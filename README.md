# Mapa de Cálculo III

Proyecto académico de la FES Acatlán. Presenta cuatro problemas del campus:
FES Directo, estacionamiento, volumen de agua y contenedores de PET.
La portada enlaza a los cuadernos de Colab. El modo cinematográfico ofrece
una película y una simulación del campus. El sitio es estático; no requiere
compilar ni instalar dependencias.

## Abrir el sitio

- Abre [index.html](index.html) directamente para consultar la portada y
  sus enlaces. Para leer las cuatro entregas sin conexión, abre
  [resultados.html](resultados.html) o la [versión en texto](respaldo/resultados.txt).
  Los cuadernos de Colab sí requieren conexión.
- Para usar las fichas interactivas, [la película](cinematografico.html),
  la simulación y las herramientas, ejecuta `python3 -m http.server` en
  la raíz y abre [localhost:8000](http://localhost:8000/).

## Documentación

[Consultar el sitio de documentación](https://luismac2022.github.io/C3/docs/).

- [Arquitectura: páginas, scripts y flujo de datos](docs/arquitectura.md)
- [Datos: formatos y actualización de entregas](docs/datos.md)
- [Película, simulación y modos](docs/simulacion.md)
- [Minijuegos de PET y composta](docs/juegos.md)
- [Mantenimiento, publicación y nuevos problemas](docs/mantenimiento.md)
- [Resiliencia y recuperación](RESILIENCIA.md)

## Antes de publicar

```sh
python3 herramientas/compilar_respaldo.py --check
python3 herramientas/probar_resiliencia.py
```

Abre también las páginas del [mapa del sitio](sitemap.xml) desde el servidor
local y revisa los enlaces antes de publicar.
