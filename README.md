# OCR de presupuestos manuscritos

Web app en React para subir varias imagenes o PDFs de un presupuesto escrito a mano, preparar las paginas antes del OCR, unificar la transcripcion, detectar lineas de presupuesto y exportar una plantilla editable a PDF.

## Funciones incluidas

- Subida multiple de JPG, JPEG, PNG, WEBP, capturas y PDF multipagina.
- Arrastrar y soltar archivos, boton de subida y boton movil "Escanear presupuesto".
- Miniaturas con reordenacion y eliminacion individual.
- Procesado de varias imagenes/PDFs como un unico presupuesto.
- Referencia de origen por bloque OCR: `Imagen 1`, `PDF pagina 1`, etc.
- Sistema OCR hibrido: preprocesado automatico, Tesseract.js y capa contextual de interpretacion.
- Herramientas previas al OCR: recorte, rotacion, correccion de inclinacion, contraste, brillo/sombras, normalizacion y limpieza simple de ruido.
- Correccion de errores OCR comunes: `O/0`, `l/1`, `S/5` y simbolo de euro mal detectado.
- Interpretacion de abreviaturas: `uds`, `m`, `cm`.
- Porcentaje de confianza por campo y confianza global por linea.
- Aprendizaje local: cuando el usuario corrige un campo, se guarda una regla en `localStorage` para futuras detecciones.
- OCR local con Tesseract.js y servicio aislado para sustituirlo por una API externa o IA multimodal.
- Transcripcion editable y descarga en TXT.
- Extraccion flexible de concepto, medidas, cantidad, precio unitario, total y observaciones.
- Lineas marcadas como "pendiente de revisar" cuando faltan datos.
- Edicion, alta, eliminacion y reordenacion de lineas.
- Calculo automatico de subtotal, IVA y total final.
- Traduccion espanol/ingles de transcripcion, conceptos y observaciones, manteniendo precios, cantidades y medidas.
- Plantilla final editable en espanol o ingles.
- Exportacion a PDF.
- Guardado temporal en `localStorage`.

## Instalacion

```bash
npm install
```

## Ejecutar en desarrollo

```bash
npm run dev
```

Vite mostrara una URL local, normalmente `http://127.0.0.1:5173`.

## Compilar para produccion

```bash
npm run build
```

## Desplegar en Netlify

El proyecto ya incluye `netlify.toml`, por lo que Netlify detectara:

- Comando de build: `npm run build`
- Carpeta publicada: `dist`
- Version de Node: `20`
- Redireccion SPA: `/* -> /index.html`

Pasos recomendados:

1. Sube el proyecto a un repositorio de GitHub, GitLab o Bitbucket.
2. En Netlify, crea un nuevo sitio con "Add new site" y conecta el repositorio.
3. Deja los valores detectados por `netlify.toml`.
4. Pulsa "Deploy site".

Tambien puedes desplegar manualmente:

```bash
npm install
npm run build
```

Despues arrastra la carpeta `dist` a Netlify Drop.

## ZIP para Netlify

El ZIP de este proyecto contiene el codigo fuente listo para Netlify. Para usarlo:

1. Descomprime el ZIP.
2. Sube la carpeta descomprimida a un repositorio.
3. Conecta ese repositorio en Netlify.
4. Netlify ejecutara `npm run build` y publicara `dist`.

Importante: Netlify Drop manual necesita la carpeta `dist` ya compilada. Si quieres usar Netlify Drop sin repositorio, primero ejecuta `npm install` y `npm run build`, y despues sube `dist`.

## Notas importantes

- El OCR manuscrito no es perfecto. La aplicacion esta pensada para revisar y corregir manualmente antes de generar el presupuesto.
- La traduccion incluida es local y conservadora. Esta preparada para no alterar importes, cantidades ni medidas; para traduccion profesional puede sustituirse por una API en `src/services/translationService.js`.
- La capa OCR esta en `src/services/ocrService.js`.
- El preprocesado de imagen esta en `src/services/imageTransformService.js`.
- La extraccion por reglas esta en `src/services/extractionService.js`.
- La capa contextual tipo IA esta en `src/services/contextInterpreterService.js`.
- La memoria de aprendizaje esta en `src/services/learningService.js`.
