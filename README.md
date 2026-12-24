# Aviso Continuo

Prototipo demostrativo de un Trabajo Fin de Máster en Derecho Digital. Muestra que, cuando un presentador generado por IA vende en directo, informar de su naturaleza artificial **durante toda la emisión** es técnicamente sencillo y compatible con la compra.

Todo es simulado y ficticio: tienda, producto, proveedor, público, chat y firma. No hay backend ni se guardan datos.

- **Demo en línea:** https://masilucia.github.io/aviso-continuo/
- **Anexo técnico** (arquitectura, reglas de verificación y estructura del registro JSON): [docs/Anexo-tecnico-Aviso-Continuo.docx](docs/Anexo-tecnico-Aviso-Continuo.docx)
- **Ejemplo de registro exportado:** [docs/ejemplo-registro-auditoria.json](docs/ejemplo-registro-auditoria.json)

## Qué demuestra cada elemento

| Elemento | Qué demuestra | Propuesta del TFE |
|---|---|---|
| Etiqueta permanente | Un distintivo legible y sin cierre convive con el video y la ficha de compra | Información visible durante toda la emisión |
| Aviso de incorporación | Quien entra en el minuto 75 recibe la información al llegar | La primera exposición se valora respecto de cada espectador |
| Recordatorio periódico | Un banner breve reaparece a intervalos y tras interrupciones | Refuerzo periódico de la información |
| Panel «i» | Identifica naturaleza, comerciante, proveedor, posible imitación y vía de reclamo | Segunda capa de información |
| Panel técnico | El flujo puede llevar metadatos de origen (ejemplo, sin implementar C2PA) | Marcado legible por máquina |
| Auditor | El cumplimiento se puede medir, registrar y exportar en JSON | Verificabilidad por autoridad o comerciante |
| Escenarios | Contrasta aviso continuo, solo inicial y ninguno | Insuficiencia del aviso único |

**CUMPLE / NO CUMPLE se refiere al estándar propuesto en el TFE, no al RIA.** Exige a la vez: etiqueta visible, ningún recordatorio omitido y nadie que haya entrado sin aviso. Al restablecer el aviso se vuelve a CUMPLE, pero los fallos quedan en el registro.

## Encaje normativo

| Fuente | Carácter | Relación con el prototipo |
|---|---|---|
| Art. 50.5 Reglamento (UE) 2024/1689 (RIA) | Vinculante | Información clara y distinguible, **a más tardar** en la primera interacción o exposición, y accesible |
| Directrices de la Comisión C/2026/6005, punto 143 | No vinculante | La primera exposición se valora también respecto de quienes llegan después |
| Código de buenas prácticas sobre transparencia de contenidos generados por IA (2026), submedida 1.2.2.b | Voluntario | Para ultrafalsificaciones en video, con mención expresa del contenido en directo: etiqueta al inicio, a intervalos regulares cuando sea posible y tras interrupciones; alienta la permanente |
| KFTC (Corea del Sur), pauta de 2020 | Derecho comparado, por analogía | Los 5 minutos se refieren a revelar publicidad en directos, no a presentadores de IA |

La propuesta convierte en exigible, concreto y auditable lo que hoy figura sobre todo como orientación.

- **Régimen aplicable.** El avatar de la demo es abstracto y hace de sustituto neutro. Que un caso real entre en el art. 50.1 (interacción) o en el 50.4 (ultrafalsificación) depende de sus hechos.
- **Icono.** Se usa el icono básico «AI» de la Unión Europea, de uso libre. No implica adhesión al Código.
- **Accesibilidad.** El objetivo es WCAG 2.1 AA, con EN 301 549 y la Directiva (UE) 2019/882 como referencia: foco gestionado, teclado, `aria-live="polite"`, contraste y respeto de «reducir movimiento».

Las referencias se cotejaron con las fuentes oficiales: Directrices de la Comisión sobre el art. 50 RIA (C/2026/6005, DOUE de 12.11.2026), Código de buenas prácticas sobre transparencia de contenidos generados por IA (versión final de 10.6.2026) y Directrices de la KFTC sobre recomendaciones y avales (revisión de 2020, vigente desde el 1.9.2020).

## Guion breve para la presentación

1. Activar **Modo demostración**: 5 minutos de emisión pasan en 20 segundos.
2. Esperar el recordatorio y ver cómo aparece en el auditor.
3. Pulsar **Simular espectador que entra tarde** y luego «Entendido».
4. Elegir **Solo aviso inicial** y repetir: quien entra en el minuto 75 no recibe nada.
5. Elegir **Modo incumplimiento**, dejar pasar un intervalo y exportar el JSON.
6. Volver a **Aviso continuo**: se recupera el aviso y los fallos siguen registrados.

## Ejecutar

Requiere Node 20.19, 22.12 o 24 (o posterior dentro de esas líneas).

```bash
npm install
npx ng serve          # http://localhost:4200
npx ng test --watch=false
```

## Desplegar como sitio estático

```bash
npx ng build
```

Publicar el contenido de `dist/aviso-continuo/browser`. Las rutas son relativas, así que sirve cualquier subcarpeta (GitHub Pages, Netlify, servidor propio). Debe servirse por HTTP: no funciona abriendo `index.html` con doble clic. No necesita conexión a otros servicios.

## Cómo está hecho

Angular 21, componentes standalone y Signals, TypeScript estricto y SCSS.

- `servicios/aviso-continuo.service.ts`: reloj único, temporizadores y avisos.
- `servicios/auditoria.service.ts`: registro, cumplimiento y exportación.
- `datos/`: datos simulados y referencias normativas.
- `i18n/`: textos en español e inglés.

## Limitaciones

- El auditor mide la etiqueta en la página (tamaño, posición, opacidad y si algo la tapa), cada medio segundo. No detecta capas que ignoran el puntero ni sustituye a una auditoría independiente.
- Los recordatorios se posponen mientras está abierto el aviso de incorporación o el panel «i», para no registrar como mostrado algo tapado.
- Con la pestaña del navegador oculta, la simulación se detiene.
- El registro no está firmado y se pierde al recargar.
