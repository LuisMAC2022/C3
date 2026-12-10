#!/usr/bin/env python3
"""Materializa la entrega estática de C3. Usa solo la biblioteca estándar."""

import argparse
from decimal import Decimal
from hashlib import sha256
from html import escape
import json
import math
from pathlib import Path
import re
from urllib.parse import urlsplit
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

RAIZ = Path(__file__).resolve().parents[1]
TEMAS = {
    "fes_directo": "FES Directo",
    "estacionamiento": "Estacionamiento",
    "agua": "Volumen de agua",
    "basura": "Contenedores de PET",
}
FUENTES = {tema: f"data/{tema}/resultados.json" for tema in TEMAS}
COORDENADAS = ("data/basura/cafeterias.json", "data/basura/contenedores.json")
OBLIGATORIAS = {
    "fes_directo": ("Área exacta de la parada", "13–14 h", "18–19 h", "21–22 h"),
    "estacionamiento": ("Área bruta de los cuatro bloques", "Parejas por pasillo",
                        "Capacidad", "Área por pareja", "Demanda de 59 autos",
                        "Demanda de 60 autos", "Demanda de 61 autos"),
    "agua": ("Prueba lineal", "Escenario principal", "Caso auxiliar sobre el plano xy"),
    "basura": ("Propuesta con k = 3", "Los 16 contenedores actuales",
               "Propuesta con k = 1", "Propuesta con k = 2", "Propuesta con k = 4"),
}
PUENTE = {
    "planeado": "Qué se planeó",
    "entregado": "Qué se entregó",
    "por_que": "Por qué cambió",
    "conexion": "Conexión con la simulación",
}
INI = "<!-- respaldo:inicio -->"
FIN = "<!-- respaldo:fin -->"


def exigir(condicion, mensaje):
    if not condicion:
        raise ValueError(mensaje)


def json_de(ruta):
    return json.loads((RAIZ / ruta).read_text(encoding="utf-8"))


def texto(valor):
    return isinstance(valor, str) and bool(valor.strip())


def url_segura(valor):
    if not texto(valor):
        return None
    url = urlsplit(valor)
    return valor if url.scheme == "https" and url.hostname and not url.username else None


def buscar(filas, nombre):
    coincidencias = [fila for fila in filas if fila["nombre"].split(" · ")[0] == nombre]
    exigir(len(coincidencias) == 1, f"Falta o se repite el resultado «{nombre}».")
    return coincidencias[0]


def cargar():
    fichas = {}
    for tema, ruta in FUENTES.items():
        try:
            ficha = json_de(ruta)
            problema = ficha["problema"]
            exigir(problema["id"] == tema and "plan" not in ficha, "Se esperaba la entrega final.")
            exigir(all(texto(problema[k]) for k in ("titulo", "pregunta")), "Problema incompleto.")
            exigir(isinstance(problema["autores"], list) and problema["autores"]
                   and all(texto(a) for a in problema["autores"]), "Falta autoría.")
            exigir(all(texto(ficha[k]) for k in ("modelo", "conclusion")), "Falta modelo o conclusión.")
            url = url_segura(ficha["colab"])
            exigir(url and urlsplit(url).netloc == "colab.research.google.com"
                   and urlsplit(url).path.startswith("/drive/"), "Enlace a Colab inválido.")
            for col in ("resultados", "datos"):
                exigir(isinstance(ficha[col], list) and ficha[col], f"Falta {col}.")
                for fila in ficha[col]:
                    exigir(texto(fila["nombre"]) and texto(fila["valor"])
                           and isinstance(fila["unidad"], str), f"Fila incompleta en {col}.")
            for nombre in OBLIGATORIAS[tema]:
                buscar(ficha["resultados"], nombre)
            exigir(all(texto(ficha["puente"][k]) for k in PUENTE), "Falta un apartado del puente.")
            fichas[tema] = ficha
        except (OSError, ValueError, TypeError, KeyError, AttributeError) as error:
            raise ValueError(f"{ruta}: {error}") from error
    return fichas


def numero(fila):
    return Decimal(fila["valor"].removeprefix("≈ ").replace(",", ""))


def invariantes(fichas):
    """Contrasta las cifras publicadas con sus fórmulas, no con una corrida."""
    fes, estacion, agua, pet = (fichas[t] for t in TEMAS)
    fs, es, ag, ps = [f["resultados"] for f in (fes, estacion, agua, pet)]
    micro = int(numero(buscar(fes["datos"], "Capacidad por micro")))
    filas_fes = []
    for hora in ("13–14 h", "18–19 h", "21–22 h"):
        resultado = buscar(fs, hora)
        q = numero(resultado)
        t = int(re.search(r"T = (\d+)$", buscar(fes["datos"], hora)["valor"])[1])
        capacidad = micro * (60 // t)
        fila = max(Decimal(0), q - capacidad)
        requeridas = math.ceil(q / micro)
        exigir(f"capacidad de {capacidad} " in resultado["descripcion"]
               and f"Se necesitan {requeridas} micros" in resultado["descripcion"],
               f"FES Directo: no coincide capacidad o micros de {hora}.")
        publicada = re.search(r"(\d+(?:\.\d+)?) en fila", resultado["descripcion"])
        exigir(publicada and abs(Decimal(publicada[1]) - fila) <= Decimal("0.05"),
               f"FES Directo: diferencia en fila de {hora}.")
        filas_fes.append((hora, f"{q} estudiantes/h; capacidad {capacidad}; fila {fila:.2f}."))
    exigir(max(filas_fes, key=lambda item: Decimal(item[1].split()[0]))[0] == "18–19 h",
           "FES Directo: revisar hora pico y actualizar narrativa.")
    exigir(round(80 + 80 / math.pi, 2) == float(numero(buscar(fs, "Área exacta de la parada"))),
           "FES Directo: área no coincide.")

    # Largos del caso de referencia del cuaderno; no se leen de la simulación.
    a, b, p, r = (float(re.search(r"\$" + k + r"=([\d.]+)\$", estacion["modelo"])[1])
                  for k in ("a", "b", "p", "r"))
    parejas = [math.floor((largo - 2 * r) / a) for largo in (32.1, 31.8, 31.6)]
    capacidad = int(numero(buscar(es, "Capacidad")))
    modulo = numero(buscar(es, "Área por pareja"))
    exigir(capacidad == 2 * sum(parejas) and len(set(parejas)) == 1
           and parejas[0] == numero(buscar(es, "Parejas por pasillo"))
           and math.isclose(float(modulo), a * (2 * b + p)), "Estacionamiento: geometría incoherente.")
    for demanda in (59, 60, 61):
        exigir(numero(buscar(es, f"Demanda de {demanda} autos")) == ((demanda + 2) // 2) * modulo,
               f"Estacionamiento: área incorrecta para {demanda} autos.")

    h = float(numero(buscar(agua["datos"], "Nivel de agua en la depresión")))
    # Jacobiano 3 de (x,y)=(3+3u,1+v); el disco mojado cabe en el tramo.
    exigir(0 <= h <= .036, "Agua: el caso ya no cabe en la depresión sin desbordar.")
    exacto = 3 * math.pi * h * h / (2 * .036)
    volumen = float(numero(buscar(ag, "Escenario principal")))
    exigir(math.isclose(exacto, volumen, abs_tol=.00005), "Agua: el volumen no coincide.")

    cafes = json_de(COORDENADAS[0])["puntos"]
    contenedores = json_de(COORDENADAS[1])
    puntos = [(c["x"], c["y"]) for c in cafes]
    referencias = [(c["x"], c["y"]) for c in contenedores]
    propuesta = buscar(ps, "Propuesta con k = 3")
    centros = [tuple(map(float, xy)) for xy in re.findall(r"\(([\d.]+), ([\d.]+)\)", propuesta["descripcion"])]
    exigir(len(centros) == 3 and len(puntos) == numero(buscar(pet["datos"], "Cafeterías"))
           and len(referencias) == numero(buscar(pet["datos"], "Contenedores de referencia")),
           "PET: faltan coordenadas o no coinciden los recuentos.")
    recorrido = lambda destinos: sum(min(math.dist(c, p) for p in destinos) for c in puntos)
    referencia_tres = int(re.search(r"suman ([\d,]+) u", propuesta["descripcion"])[1].replace(",", ""))
    from itertools import combinations
    exigir(round(recorrido(centros)) == numero(propuesta)
           and round(min(map(recorrido, combinations(referencias, 3)))) == referencia_tres
           and round(recorrido(referencias)) == numero(buscar(ps, "Los 16 contenedores actuales")),
           "PET: los recorridos de referencia no se reproducen.")
    return {
        "fes_directo": (
            "Capacidad = estudiantes por micro × ⌊60 / intervalo⌋; fila = máximo(0, demanda − capacidad). Ventanas de salida del campus; no son aforos.",
            filas_fes,
        ),
        "estacionamiento": (
            f"{capacidad} cajones en la sección estudiada; {capacidad-1} autos simultáneos si se reserva un lugar. Cada pareja con pasillo ocupa {modulo} m².",
            [],
        ),
        "agua": (
            f"Volumen = integral doble de la profundidad positiva. Con el nivel de {h:.2f} m, el escenario hipotético retiene {volumen:.4f} m³ (unos {round(volumen*1000)} L); no es una medición ni incluye lluvia o drenaje.",
            [],
        ),
        "basura": (
            f"Se optimiza distancia al cuadrado, pero se compara recorrido en línea recta: {propuesta['valor']} frente a {referencia_tres:,} unidades con 3 contenedores. Los 16 actuales juntos: {buscar(ps, 'Los 16 contenedores actuales')['valor']} unidades. No son metros.",
            [],
        ),
    }


def plano(valor):
    """Conserva la notación LaTeX; quita solo el énfasis de Markdown."""
    bloques = re.split(r"(\$\$.*?\$\$|\$[^$\n]+\$)", valor, flags=re.S)
    return "".join(t if i % 2 else t.replace("**", "") for i, t in enumerate(bloques))


def parrafos(valor):
    return "".join(f"<p>{escape(t)}</p>" for t in plano(valor).split("\n\n") if t.strip())


def con_unidad(fila):
    return " ".join(filter(None, (fila["valor"], fila["unidad"])))


def lista_datos(filas, clase):
    contenido = []
    for f in filas:
        detalle = " · ".join(f[k] for k in ("descripcion", "fuente", "nota") if texto(f.get(k)))
        contenido.append(f"<dt>{escape(f['nombre'])}</dt>"
                         f"<dd><strong>{escape(con_unidad(f))}</strong>"
                         + (f" — {escape(detalle)}</dd>" if detalle else "</dd>"))
    return f'<dl class="{clase}">' + "\n".join(contenido) + "</dl>"


def seccion(tema, ficha, referencia):
    problema = ficha["problema"]
    resumen, ventanas = referencia
    partes = [f'<section id="{tema}">', f"<h2>{escape(problema['titulo'])}</h2>",
              f"<p><strong>Pregunta:</strong> {escape(problema['pregunta'])}</p>",
              f"<p><strong>Autoría:</strong> {escape(', '.join(problema['autores']))}</p>",
              f'<p><a href="{escape(ficha["colab"])}">Abrir {TEMAS[tema]} en Google Colab</a></p>',
              f"<p><strong>Referencia:</strong> {escape(resumen)}</p>"]
    if ventanas:
        partes.append("<ul>" + "".join(f"<li>{hora}: {detalle}</li>" for hora, detalle in ventanas) + "</ul>")
    partes.extend(("<h3>Resultados finales</h3>", lista_datos(ficha["resultados"], "resultados"),
                   "<h3>Conclusión y alcance</h3>", parrafos(ficha["conclusion"]),
                   "<h3>Modelo</h3>", parrafos(ficha["modelo"]),
                   "<h3>Datos y supuestos</h3>", lista_datos(ficha["datos"], "datos"),
                   "<details><summary>Del plan a la entrega</summary>"))
    for clave, titulo in PUENTE.items():
        partes.extend((f"<h3>{titulo}</h3>", parrafos(ficha["puente"][clave])))
    partes.extend(("</details>", "<details><summary>Referencias y uso de IA</summary>", "<h3>Referencias</h3>"))
    referencias = []
    for clave, ref in ficha.get("referencias", {}).items():
        enlace = url_segura(ref.get("enlace"))
        leyenda = "" if ref.get("verificada") else " · Verificación pendiente."
        referencias.append(f"<li>{escape(clave)} {escape(ref['apa'])}{leyenda}"
                           + (f' <a href="{escape(enlace)}">Consultar fuente {escape(clave)}</a>' if enlace else "")
                           + "</li>")
    partes.append("<ul>" + "".join(referencias) + "</ul>" if referencias else "<p>No se declararon referencias.</p>")
    partes.append("<h3>Uso de IA</h3>")
    usos = ficha.get("uso_ia", [])
    if usos:
        partes.append("<ul>" + "".join("<li>" + escape(" · ".join(
            registro.get(k) or "No registrado" for k in ("herramienta", "paso", "prompt", "verificacion")
        )) + "</li>" for registro in usos) + "</ul>")
    else:
        partes.append("<p>No se declaró uso de IA.</p>")
    partes.extend(("</details>", "</section>"))
    return "\n".join(partes)


def html(fichas, referencias):
    indice = "".join(f'<li><a href="#{tema}">{etiqueta}</a></li>' for tema, etiqueta in TEMAS.items())
    cuerpo = "\n".join(seccion(t, fichas[t], referencias[t]) for t in TEMAS)
    return f"""<!doctype html>
<!-- Generado por herramientas/compilar_respaldo.py a partir de las fichas finales. -->
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Entrega autónoma del proyecto de Cálculo III de la FES Acatlán: resultados, modelos y supuestos de cuatro problemas.">
<meta name="keywords" content="Cálculo III, FES Acatlán, resultados, respaldo">
<title>Resultados de Cálculo III sin conexión | UNAM, México</title>
<link rel="icon" href="data:,">
</head>
<body>
<header>
<h1>Un día en Acatlán: resultados de Cálculo III</h1>
<p>FES Acatlán · Proyecto académico · Profesor Ricardo Guzmán Fuentes.</p>
<p>Esta edición contiene las cuatro entregas sin JavaScript, hojas de estilo, imágenes, simulación ni conexión. Los enlaces a Colab y a fuentes externas sí necesitan Internet. Las fórmulas detalladas conservan la notación LaTeX; las cifras de referencia se pueden leer directamente.</p>
<nav aria-label="Problemas"><ul>{indice}</ul></nav>
</header>
<main>
{cuerpo}
</main>
</body>
</html>
"""


def texto_completo(fichas, referencias):
    lineas = ["UN DÍA EN ACATLÁN · RESULTADOS DE CÁLCULO III", "FES Acatlán · Profesor Ricardo Guzmán Fuentes",
              "Edición local sin animaciones. Los Colab y fuentes enlazadas requieren Internet."]
    for tema in TEMAS:
        f = fichas[tema]
        lineas.extend(("", f["problema"]["titulo"].upper(), f["problema"]["pregunta"],
                       "Autoría: " + ", ".join(f["problema"]["autores"]), "Colab: " + f["colab"],
                       "Referencia: " + referencias[tema][0]))
        lineas.extend(f"{h}: {v}" for h, v in referencias[tema][1])
        lineas.append("Resultados finales:")
        for fila in f["resultados"]:
            lineas.append(f"- {fila['nombre']}: {con_unidad(fila)} — {fila.get('descripcion', '')}")
        lineas.extend(("Conclusión: " + f["conclusion"], "Modelo: " + plano(f["modelo"]), "Datos y supuestos:"))
        for fila in f["datos"]:
            lineas.append(f"- {fila['nombre']}: {con_unidad(fila)} — " + " · ".join(
                fila[k] for k in ("fuente", "nota") if texto(fila.get(k))))
        for clave, titulo in PUENTE.items():
            lineas.append(titulo + ": " + plano(f["puente"][clave]))
        lineas.append("Referencias:")
        for clave, ref in f.get("referencias", {}).items():
            lineas.append(f"- {clave} {ref['apa']} {ref.get('enlace', '')}".rstrip())
        if not f.get("referencias"):
            lineas.append("No se declararon referencias.")
        lineas.append("Uso de IA:")
        for registro in f.get("uso_ia", []):
            lineas.append("- " + " · ".join(registro.get(k) or "No registrado"
                                           for k in ("herramienta", "paso", "prompt", "verificacion")))
        if not f.get("uso_ia"):
            lineas.append("No se declaró uso de IA.")
    return "\n".join(lineas) + "\n"


def actualizar_portada(referencias):
    portada = RAIZ / "index.html"
    if not portada.is_file():
        return {}
    original = portada.read_text(encoding="utf-8")
    if INI not in original and FIN not in original:
        return {}
    exigir(original.count(INI) == original.count(FIN) == 1 and original.index(INI) < original.index(FIN),
           "Marcadores incompletos en index.html; conserva ambos o retira el bloque.")
    items = "\n".join(
        f'          <li><a href="resultados.html#{tema}">{etiqueta}</a>: {escape(referencias[tema][0])}</li>'
        for tema, etiqueta in TEMAS.items()
    )
    return {"index.html": re.sub(
        re.escape(INI) + r".*?" + re.escape(FIN),
        lambda _: f"{INI}\n{items}\n        {FIN}", original, flags=re.S
    )}


def materializar():
    fichas = cargar()
    referencias = invariantes(fichas)
    return {"resultados.html": html(fichas, referencias),
            "respaldo/resultados.txt": texto_completo(fichas, referencias),
            **actualizar_portada(referencias)}


def construir_paquete(destino, salidas):
    archivos = {p: salidas[p].encode("utf-8") for p in ("resultados.html", "respaldo/resultados.txt")}
    for ruta in (*FUENTES.values(), *COORDENADAS, "herramientas/compilar_respaldo.py",
                 "respaldo/ABRIR.txt"):
        archivos[ruta] = (RAIZ / ruta).read_bytes()
    archivos["SHA256SUMS"] = "".join(
        f"{sha256(datos).hexdigest()}  {ruta}\n" for ruta, datos in sorted(archivos.items())
    ).encode("utf-8")
    with ZipFile(destino, "w") as paquete:
        for ruta, datos in sorted(archivos.items()):
            paquete.writestr(ZipInfo(ruta), datos, compress_type=ZIP_DEFLATED, compresslevel=9)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Comprueba sin modificar los archivos.")
    parser.add_argument("--paquete", type=Path, help="Guarda una copia ZIP autónoma.")
    args = parser.parse_args()
    try:
        salidas = materializar()
        if args.check:
            diferentes = [p for p, contenido in salidas.items()
                          if not (RAIZ / p).is_file() or (RAIZ / p).read_bytes() != contenido.encode("utf-8")]
            exigir(not diferentes, "Copias ausentes o desactualizadas: " + ", ".join(diferentes))
        else:
            for ruta, contenido in salidas.items():
                p = RAIZ / ruta
                p.parent.mkdir(parents=True, exist_ok=True)
                temporal = p.with_suffix(p.suffix + ".tmp")
                temporal.write_bytes(contenido.encode("utf-8"))
                temporal.replace(p)
        if args.paquete:
            exigir(not args.paquete.exists(), "El ZIP ya existe; elige otro nombre.")
            construir_paquete(args.paquete, salidas)
    except (ValueError, OSError, TypeError, KeyError, AttributeError, ArithmeticError) as error:
        parser.exit(1, f"No se generó una entrega válida: {error}\n")
    print("Resultados e invariantes verificados: " + ", ".join(TEMAS))


if __name__ == "__main__":
    main()
