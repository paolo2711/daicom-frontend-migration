import { Toast } from '@/plugins/alerts'

// Abrir un PDF aparte: el mismo texto en cada boton que lo hace.
export const OTRA_PESTANA = 'Abrir en otra pestaña'

export const abrirEnOtraPestana = (url) => {
  if (url) window.open(url, '_blank', 'noopener')
}

// Uno guardado (su direccion) o uno elegido que todavia no se sube.
export function abrirPdf (pdf) {
  if (!(pdf instanceof File)) return abrirEnOtraPestana(pdf)
  const url = URL.createObjectURL(pdf)
  abrirEnOtraPestana(url)
  setTimeout(() => URL.revokeObjectURL(url), 60000)
}

// Un PDF del back por su ruta, del mismo origen que la pagina: el back no deja mostrar sus archivos dentro de otro
// sitio (X-Frame-Options SAMEORIGIN). Un blob ya es de la pagina: va tal cual.
export function delMismoOrigen (url) {
  if (url.startsWith('blob:')) return url
  const { pathname, search } = new URL(url, window.location.origin)
  return `${pathname}${search}`
}

// El navegador de una computadora dibuja el PDF dentro de la pagina y lo imprime; el de un celular no.
export const SE_IMPRIME_AQUI = !/Android|iPhone|iPad/i.test(navigator.userAgent)

// El cuadro de impresion del sistema con el PDF, sin descargarlo. Si el navegador no deja, lo abre aparte.
export function imprimirPdf (url) {
  if (!url) return
  document.getElementById('hoja-para-imprimir')?.remove()
  const hoja = Object.assign(document.createElement('iframe'), { id: 'hoja-para-imprimir', title: 'Imprimir' })
  hoja.style.cssText = 'position: fixed; right: 0; bottom: 0; width: 0; height: 0; border: 0;'
  hoja.onload = () => {
    try {
      hoja.contentWindow.focus()
      hoja.contentWindow.print()
    } catch {
      abrirEnOtraPestana(url)
    }
  }
  hoja.src = delMismoOrigen(url)
  document.body.appendChild(hoja)
}

// Lo que dice una zona de PDF (PdfDropZone) cuando le sueltan otra cosa.
export const avisarSoloPdf = () => Toast.fire({ timer: 2500, icon: 'info', title: 'Suelta un archivo PDF.' })
export const avisarPdfOImagen = () => Toast.fire({ timer: 2500, icon: 'info', title: 'Suelta un PDF o una imagen.' })
