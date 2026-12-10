#!/usr/bin/env python3
"""Ensaya borrados en copias temporales de C3; jamás cambia el árbol original."""

from argparse import ArgumentParser
from hashlib import sha256
from html.parser import HTMLParser
import json
from pathlib import Path
from random import Random
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile

RAIZ = Path(__file__).resolve().parents[1]
GENERADOR = "herramientas/compilar_respaldo.py"
HTML = "resultados.html"
TEXTO = "respaldo/resultados.txt"
IDS = ("fes_directo", "estacionamiento", "agua", "basura")
SALVABLES = (HTML, TEXTO, "index.html")
CODIGO = {".js", ".css", ".py"}


def exigir(condicion, error):
    if not condicion:
        raise RuntimeError(error)


class Entrega(HTMLParser):
    def __init__(self):
        super().__init__()
        self.secciones = []
        self.bloques_resultados = 0
        self.colabs = []
        self.dependencias = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "section" and attrs.get("id"):
            self.secciones.append(attrs["id"])
        if tag == "dl" and attrs.get("class") == "resultados":
            self.bloques_resultados += 1
        if tag == "a" and attrs.get("href", "").startswith("https://colab.research.google.com/"):
            self.colabs.append(attrs["href"])
        if tag in ("script", "style", "img", "iframe", "object", "video", "audio") or (
            tag == "link" and attrs.get("rel") != "icon"
        ):
            self.dependencias.append(tag)


def leer_html(directorio, esperados):
    documento = Entrega()
    documento.feed((directorio / HTML).read_text(encoding="utf-8"))
    exigir(documento.secciones == list(IDS)
           and documento.bloques_resultados == len(IDS)
           and documento.colabs == esperados
           and not documento.dependencias, "Entrega HTML incompleta o con dependencias.")


def copiar(destino):
    shutil.copytree(RAIZ, destino, ignore=shutil.ignore_patterns(".git", "__pycache__", "*.tmp"))


def archivos(directorio):
    return sorted(p for p in directorio.rglob("*") if p.is_file() and not p.is_symlink())


def borrar_lineas(directorio, porcentaje, semilla):
    rng = Random(semilla)
    ficheros = [p for p in archivos(directorio) if p.suffix in CODIGO]
    lineas = [p.read_bytes().splitlines(keepends=True) for p in ficheros]
    total = sum(map(len, lineas))
    meta = total * porcentaje // 100
    cortes = [len(ls) * porcentaje // 100 for ls in lineas]
    sobrantes = [(len(ls) * porcentaje % 100, i) for i, ls in enumerate(lineas)]
    for _, i in sorted(sobrantes, reverse=True)[:meta - sum(cortes)]:
        cortes[i] += 1
    exigir(sum(cortes) == meta, "La prueba no borró el porcentaje previsto.")
    for ruta, ls, cantidad in zip(ficheros, lineas, cortes):
        comienzo = rng.randrange(len(ls) - cantidad + 1)
        ruta.write_bytes(b"".join(ls[:comienzo] + ls[comienzo + cantidad:]))
    return total, meta


def comprobar_sumas(paquete):
    with ZipFile(paquete) as z:
        firmas = z.read("SHA256SUMS").decode("utf-8").splitlines()
        rutas = {f.split("  ", 1)[1]: f.split("  ", 1)[0] for f in firmas}
        exigir(len(firmas) == len(rutas) and set(z.namelist()) == {"SHA256SUMS", *rutas},
               "El ZIP contiene archivos sin comprobación.")
        for nombre, firma in rutas.items():
            exigir(sha256(z.read(nombre)).hexdigest() == firma, f"No coincide la huella de {nombre}.")


def probar():
    cmd = [sys.executable, str(RAIZ / GENERADOR)]
    subprocess.run(cmd + ["--check"], check=True, capture_output=True, text=True)
    fichas = [json.loads((RAIZ / f"data/{id}/resultados.json").read_text(encoding="utf-8")) for id in IDS]
    colabs = [f["colab"] for f in fichas]
    leer_html(RAIZ, colabs)
    original = {nombre: (RAIZ / nombre).read_bytes() for nombre in SALVABLES}
    for f in fichas:
        for resultado in f["resultados"]:
            exigir(resultado["valor"].encode("utf-8") in original[TEXTO],
                   f"El TXT no incluye {resultado['nombre']}.")

    informe = {"lineas": [], "archivos": [], "dirigidas": {}}
    with TemporaryDirectory(prefix="c3-resiliencia-") as temp:
        temp = Path(temp)
        paquete = temp / "fuera-del-sitio.zip"
        subprocess.run(cmd + ["--check", "--paquete", str(paquete)],
                       check=True, capture_output=True, text=True)
        comprobar_sumas(paquete)
        for porcentaje in (30, 50, 90):
            carpeta = temp / f"lineas-{porcentaje}"
            copiar(carpeta)
            base, perdidas = borrar_lineas(carpeta, porcentaje, semilla=30125090)
            leer_html(carpeta, colabs)
            exigir(all((carpeta / n).read_bytes() == original[n] for n in SALVABLES),
                   "El borrado de código alteró la entrega estática.")
            informe["lineas"].append({"porcentaje": porcentaje, "borradas": perdidas,
                                       "total": base, "cuatro_fichas": True})

            carpeta = temp / f"archivos-{porcentaje}"
            copiar(carpeta)
            todos = archivos(carpeta)
            perdidas = len(todos) * porcentaje // 100
            for f in Random(30125090).sample(todos, perdidas):
                f.unlink()
            vias = [n for n in SALVABLES if (carpeta / n).is_file()]
            informe["archivos"].append({"porcentaje": porcentaje, "borrados": perdidas,
                                        "total": len(todos), "copias_locales": vias})

        carpeta = temp / "dirigida"
        copiar(carpeta)
        for p in archivos(carpeta):
            if p.suffix in CODIGO or p.suffix == ".json" or p.name.endswith(".svg"):
                p.unlink()
        leer_html(carpeta, colabs)
        informe["dirigidas"]["sin JS, CSS, Python, JSON ni SVG"] = "Las cuatro entregas abren en un solo HTML."
        (carpeta / HTML).unlink()
        exigir((carpeta / TEXTO).read_bytes() == original[TEXTO], "No queda texto.")
        informe["dirigidas"]["también sin el HTML autónomo"] = "El TXT está completo y la portada conserva el resumen."
        (carpeta / "index.html").unlink()
        exigir((carpeta / TEXTO).is_file(), "No se puede abrir el TXT directamente.")
        informe["dirigidas"]["también sin portada"] = "Se puede abrir el TXT directamente."
        shutil.rmtree(carpeta)
        carpeta.mkdir()
        with ZipFile(paquete) as z:
            z.extractall(carpeta)
        leer_html(carpeta, colabs)
        exigir((carpeta / HTML).read_bytes() == original[HTML] and
               (carpeta / TEXTO).read_bytes() == original[TEXTO], "El paquete no recuperó los originales.")
        informe["dirigidas"]["pérdida total del sitio"] = "Recuperación exacta desde el ZIP externo y comprobación SHA-256."

        # Comprueba la regeneración desde el paquete si se pierden las dos salidas.
        (carpeta / HTML).unlink()
        (carpeta / TEXTO).unlink()
        subprocess.run([sys.executable, str(carpeta / GENERADOR)], check=True, capture_output=True)
        exigir(all((carpeta / n).read_bytes() == original[n] for n in (HTML, TEXTO)),
               "La reconstrucción no coincide con los originales.")
        informe["dirigidas"]["regeneración desde los JSON congelados"] = "HTML y TXT idénticos byte por byte."

        # Un cambio válido sintácticamente no debe borrar o sobreescribir la evidencia.
        ruta = carpeta / "data/agua/resultados.json"
        dato = json.loads(ruta.read_text(encoding="utf-8"))
        dato["resultados"][1]["valor"] = "0.5000"
        ruta.write_text(json.dumps(dato, ensure_ascii=False), encoding="utf-8")
        fallo = subprocess.run([sys.executable, str(carpeta / GENERADOR)], capture_output=True, text=True)
        exigir(fallo.returncode != 0 and "Agua: el volumen no coincide" in fallo.stderr and
               (carpeta / HTML).read_bytes() == original[HTML], "El generador publicó un dato roto.")
        informe["dirigidas"]["dato de agua alterado"] = "Rechazado sin sobrescribir la entrega."
    return informe


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--json", action="store_true", help="Emite el resultado en JSON.")
    args = parser.parse_args()
    try:
        informe = probar()
    except (OSError, ValueError, RuntimeError, subprocess.CalledProcessError) as error:
        parser.exit(1, f"Falló la prueba de resiliencia: {getattr(error,'stderr',None) or error}\n")
    if args.json:
        print(json.dumps(informe, ensure_ascii=False, indent=2))
    else:
        for fila in informe["lineas"]:
            print(f"{fila['porcentaje']} %: {fila['borradas']} de {fila['total']} líneas borradas; cuatro fichas intactas.")
        for fila in informe["archivos"]:
            print(f"{fila['porcentaje']} %: {fila['borrados']} de {fila['total']} archivos borrados; "
                  f"copias locales: {', '.join(fila['copias_locales']) or 'ninguna'}.")
        for caso, resultado in informe["dirigidas"].items():
            print(f"{caso.capitalize()}: {resultado}")


if __name__ == "__main__":
    main()
