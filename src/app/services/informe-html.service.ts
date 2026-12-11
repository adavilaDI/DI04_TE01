// *****************************************************************************
// InformeHtmlService — prepara el documento independiente que imprimirá
// Puppeteer. Se mantiene separado de InformeService para que la comunicación
// HTTP y la plantilla del informe tengan responsabilidades distintas.
//
// Este servicio no muestra el HTML en una pantalla Angular. Devuelve un string
// con un documento completo porque el backend recibirá ese string y lo cargará
// en una página de Chromium antes de convertirlo en PDF.
// *****************************************************************************
import { Injectable } from '@angular/core';
import { Restaurante } from '../interface/restaurante';

// Estos datos describen los filtros que se mostrarán en la cabecera del PDF.
// La interfaz solo existe durante la comprobación de TypeScript: al ejecutar
// la aplicación no se crea ningún objeto adicional por haberla declarado.
export interface FiltrosInforme {
  busqueda: string;
  territorios: string[];
  localidades: string[];
}

@Injectable({ providedIn: 'root' })
export class InformeHtmlService {
  // El HTML incluye sus propios estilos porque Puppeteer no puede reutilizar
  // directamente los estilos SCSS encapsulados de Angular/Ionic. El método es
  // público porque InformeService lo utiliza como paso de su flujo de exportación.
  construirHTML(
    restaurantes: Restaurante[],
    imagenes: Record<string, string>,
    filtros: FiltrosInforme
  ): string {
    // TODO - Construir un documento HTML autónomo que pueda cargar Puppeteer.
    // Cada restaurante se convierte en una fila de la tabla. El operador ?? ''
    // evita escribir "null" o "undefined" si un campo no tiene valor.
    // Aquí dibujaríamos el tr de cada restaurante, luego la mostraremos en el return
    const filas = restaurantes.map(r => `
      <tr>
        <td>${r.documentName?? ''}</td>
        <td>${r.territory?? ''}</td>
        <td>${r.locality?? ''}</td>
        <td>${r.restorationType?? ''}</td>
      </tr>
    `).join('');

    // TODO - Definir los títulos y recorrer las imágenes Base64 para crear las
    // figuras que se mostrarán en la sección de gráficos.
    // Las claves coinciden con las imágenes generadas por Chart.js. Mantener
    // este contrato permite añadir gráficos sin pasar títulos por separado.
    // Los nombres coinciden con los nombres que hemos puesto en la variable configuraciones
    // del método obtenerImagenes, de esta manera sabemos qué título poner a cada gráfica
    const titulosGraficos: Record<string, string> = {
      //Título para bar chart vertical
      territorios: 'Restaurantes por territorio',
      //Título para line chart
      distinciones: 'Número de estrellas michelin y soles repsol',
      //Título para bar chart horizontal
      tipos: 'Restaurantes por tipo',
      //Título para doughnut chart
      localidades: 'Localidades con mayor número de restaurantes'
    };
    // TODO DONE 
    // Object.entries() recorre el mapa de imágenes y genera una figura por
    // cada gráfico, usando la cadena Base64 directamente como src.
    const graficos = Object.entries(imagenes)
      .map(([clave, src]) => `
        <figure class="grafico">
          <img src="${src}" alt="${titulosGraficos[clave] ?? 'Gráfica del informe'}" />
          <figcaption>${titulosGraficos[clave] ?? 'Gráfica del informe'}</figcaption>
          <br>
        </figure>
      `)
      .join('');

    // TODO -
    // Solo se muestran los filtros que tienen contenido; si no hay ninguno,
    // el PDF indica expresamente que contiene todos los restaurantes. El type
    // predicate del filter permite que TypeScript trate el resultado como
    // string[] y no como una mezcla de string y valores falsy.
    // Primero creamos un array con los filtros aplicados para después crear resumenFiltros.
    const filtrosAplicados = [
      filtros.busqueda?.trim() ? `Búsqueda: "${filtros.busqueda}"` : null,
      filtros.territorios.length ? `Territorios: ${filtros.territorios.join(', ')}` : null,
      filtros.localidades.length ? `Localidades: ${filtros.localidades.join(', ')}` : null,
    ].filter((filtro): filtro is string => Boolean(filtro));

    const resumenFiltros = filtrosAplicados.length ? 'FILTROS APLICADOS: ' + filtrosAplicados.join(', ') : 'Todos los restaurantes, no hay filtros aplicados';

    // TODO - Completar los estilos de impresión, portada, filtros, tabla y
    // sección de gráficos del documento PDF.oder insertar datos dinámicos
    // sin construir el documento mediante
    // concatenaciones independientes.
    // El CSS se incluye aquí porque este HTML se renderizará fuera de Angular.
    return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <!-- TODO - Añadir clases para darle estilo a nuestro pdf -->
        <style>
          @page { size: A4; }
          table { border-collapse: collapse; width: 100%; font-family:sans-serif;}
          th, td { border: 1px solid #ccc; padding: 8px; text-align:left; font-size: 10px; }
          thead { display: table-header-group; background-color: #3880ff;}
          tr { break-inside: avoid; }
          .resumen-grafico { break-before: page; }
          .grid-graficos {display: flex; flex-wrap: wrap; justify-content: space-between; gap: 16px}
          .grafico {width: 48%; margin: 0 0 15px 0; height: auto; font-family:sans-serif; text-align:center; break-inside: avoid;
            img {width: 100%; height: auto; display: block;}
            figcaption {margin-top: 6px; font-size: 12px; color: #555;}}
          .titulo {text-align:center; font-family:sans-serif; font-size: 20px}
        </style>
      </head>
      <body>
      <!-- TODO - Añadir el contenido del PDF
        -- Añadir texto: Guía Euskadi · Generado el XX/XX/XXXX · XX restaurantes
        -- resumenFiltros
        -- filas
        -- graficos
        -->
        <h2 class="titulo">Guía Euskadi · Generado el ${new Date().toLocaleDateString('es-ES')} · ${restaurantes.length} restaurantes</h2>
        <br>
        <h3 style="font-family:sans-serif; font-size: 12px">${resumenFiltros}</h3>
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Territorio</th>
              <th>Localidad</th>
              <th>Tipo</th>
            </tr>
          </thead>
          <tbody>${filas}</tbody>
        </table>
        <section class="resumen-grafico">
          <h3 class="titulo">Resumen gráfico</h3>
          <div class="grid-graficos">${graficos}</div>
        </section>
      </body>
      </html>
    `;
  }
}