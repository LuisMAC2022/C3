#!/usr/bin/env python3
"""Reduce decimales de los trazos del SVG de C3, sin tocar su XML."""

import argparse
from decimal import Decimal
from pathlib import Path
import gzip
import re
from xml.dom.minidom import parse

D = re.compile(r'(?<=\s)d="([^"]*)"')
NUMERO = re.compile(r"[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?")
GENERADOR = re.compile(r"^<!-- Generator: visioncortex VTracer [^\n]+ -->\n", re.M)


def redondear(trazo):
    # El plano no usa arcos: sus banderas no deben tratarse como coordenadas.
    if re.search(r"[aA]", trazo):
        raise ValueError("El trazo usa arcos SVG; este script no altera sus banderas.")
    salida = []
    anterior = 0
    for numero in NUMERO.finditer(trazo):
        separador = trazo[anterior:numero.start()]
        if not separador and anterior:
            separador = " "
        n = Decimal(numero.group()).quantize(Decimal(".1"))
        salida.append(separador + (str(n).removesuffix(".0") if n else "0"))
        anterior = numero.end()
    return "".join(salida) + trazo[anterior:]


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("svg", nargs="?", type=Path,
                     default=Path(__file__).resolve().parents[1] / "mapa_vectorizado.svg")
    args = cli.parse_args()
    p = args.svg
    original = p.read_bytes()
    texto = original.decode("utf-8")
    nuevo, n = D.subn(lambda m: 'd="' + redondear(m[1]) + '"', texto)
    if not n:
        cli.error("No se encontró ningún trazo; no se modificó el SVG.")
    nuevo = GENERADOR.sub("", nuevo, count=1).replace(' transform="translate(0,0)"', "")
    if nuevo.splitlines()[0] != texto.splitlines()[0]:
        cli.error("Cambió la primera línea del XML; no se reemplazó el SVG.")
    temporal = p.with_suffix(".svg.tmp")
    try:
        temporal.write_bytes(nuevo.encode("utf-8"))
        doc = parse(str(temporal))
        if doc.documentElement.localName != "svg" or len(doc.getElementsByTagName("path")) != n:
            cli.error("El candidato no conserva los trazos del plano.")
        doc.unlink()
        temporal.replace(p)
    finally:
        temporal.unlink(missing_ok=True)
    tam = lambda b: len(gzip.compress(b, compresslevel=6, mtime=0))
    print(f"{n} trazos · gzip: {tam(original)} → {tam(p.read_bytes())} bytes")


if __name__ == "__main__":
    main()
