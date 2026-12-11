# Bolt Energie

Contrato de electricidad dinámico (BE/NL): precios en vivo en Gladys.

**Conviene saber:** Bolt Energie no publica ninguna API. La integración lee el precio de mercado day-ahead público (fuente: [Energy-Charts](https://energy-charts.info/), CC BY 4.0, Bundesnetzagentur | SMARD.de) y aplica **las condiciones de tu contrato**. El resultado es una estimación: compárala con tu factura. Países: Bélgica y Países Bajos. Acceso: nube (sin canal local).

## Instalación

1. En Gladys, abre **Integraciones** y la tienda de integraciones externas.
2. Busca **Bolt Energie** y pulsa **Instalar**.
3. Espera a que arranque el contenedor.

## Configuración

En la pestaña **Configuración**:

- **País del contrato**: Bélgica o Países Bajos.
- **Margen del proveedor** (€/kWh, sin IVA): lo que tu hoja de precios suma al precio de mercado.
- **Red e impuestos** (€/kWh, sin IVA).
- **IVA** (%).
- **Umbral de precio bajo** (€/kWh, final): con este precio o menos, el precio se considera bajo.

El botón **Probar el servicio de precios** comprueba la conexión.

## Uso

En **Descubrimiento**, añade el dispositivo **Bolt Energie BE** (o NL). Expone, en €/kWh y actualizado cada minuto (los tramos de mercado duran 15 minutos): precio actual y siguiente, media, mínimo y máximo del día, y un indicador **Precio bajo**. Los precios de mañana llegan hacia las 13:00.

## Escenas y paneles

**Disparadores**

- **Precio bajo alcanzado**: el precio acaba de bajar al umbral o menos. Variables: `price`, `threshold`.
- **Precios de mañana publicados**: variables `average_price`, `min_price`, `max_price`.

**Acciones**

- **Actualizar los precios**: salidas `price`, `cheap`.
- **Encontrar el periodo más barato**: para 1 a 6 horas, salidas `found`, `start` (ISO 8601), `minutes_until_start`, `average_price`. Útil para poner en marcha el lavavajillas o cargar el coche.

**Widget**: **Precio de la luz** muestra el precio actual y medio, el nivel, el siguiente tramo, el rango del día y un botón de actualizar.

## Ayuda

¿Una pregunta o un problema? Pregunta en el [foro de la comunidad de Gladys](https://community.gladysassistant.com) o abre una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-bolt-energie/issues).
