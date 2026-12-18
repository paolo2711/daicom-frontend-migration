// Novedades que se muestran en Inicio. La primera entrada es la mas nueva.
//
// Una entrada por despliegue, arriba, con su numero exacto. No se renombra ni
// se toca una entrada vieja: utils/changelog.js agrupa por los tres primeros
// segmentos, asi que 3.7.1.0 a 3.7.1.5 se ven como un bloque, rotulado con la
// mas nueva del grupo (v3.7.1.5).
//
// Tres secciones, en este orden:
//
//   nuevo    algo que antes no se podia hacer
//   cambio   algo que ya estaba en la version anterior y ahora funciona o se ve distinto
//   arreglo  algo que estaba mal en la version anterior
//
// La que no tiene items se omite. Una oracion por renglon, sin ejemplos: el
// detalle tecnico va a _docs/cambios.md.
//
// APP_VERSION en api/settings.py sube en cada despliegue, sin excepcion.
//
// Convencion de version: MAYOR.modulo.arreglosGrandes.arreglosChicos
export const CHANGELOG = [
  {
    version: '3.11.8.3',
    fecha: '2026-12-18',
    cambio: [
      'Facturas: si a una factura le faltan solo céntimos, queda «Pagada» y lo que faltó se ve debajo y en su cuenta.',
      'Empresa: en Facturación se elige desde cuánto se cobra lo que falta, en «Pagada si falta menos de».',
      'Facturas: el Excel trae la columna «Faltó», y el Saldo es solo lo que falta cobrar.',
    ],
  },
  {
    version: '3.11.8.2',
    fecha: '2026-12-15',
    arreglo: [
      'Facturas: una detracción depositada a medias ya no parece completa en la barra de Cobro: lo que falta depositar queda en gris.',
    ],
  },
  {
    version: '3.11.8.1',
    fecha: '2026-12-15',
    cambio: [
      'Facturas: la barra de Cobro abarca todo el total de la factura, con la detracción depositada en azul y la que falta depositar en gris.',
      'Facturas: el Excel dice «con diferencia» cuando lo depositado de detracción no es lo que corresponde.',
      'Equipos: «Descargar precios» aparece para quien puede ver los precios, aunque no pueda editarlos.',
    ],
    arreglo: [
      'Equipos: los precios de los servicios solo los ve quien tiene permiso para verlos.',
      'Facturas: una factura con solo la detracción depositada ya no sale «Abonado».',
      'Facturas: al subir una constancia de detracción ya no se avisa diferencia por los céntimos que SUNAT redondea.',
    ],
  },
  {
    version: '3.11.8.0',
    fecha: '2026-12-15',
    nuevo: [
      'Facturas: «Subir constancias de detracción» registra cada constancia de SUNAT en su factura, como abono de detracción o como autodetracción.',
      'Facturas: estado «Por depositar» para la factura que el cliente pagó entera y cuya autodetracción falta depositar; Inicio dice cuántas son y cuánto llevar al banco.',
      'Facturas: al editar una factura subida se puede cambiar su PDF, y el nuevo se vuelve a leer.',
      'Órdenes y Certificados: «Ver información» abre el panel de la factura desde el Cobro y desde la tarjeta de la orden.',
      'Guías: «Servicio de calibración y mantenimiento» y «Traslado de equipos para servicio» entre los motivos de «Otros».',
    ],
    cambio: [
      'Permisos: cada rol se arma marcando qué puede ver, crear, editar o anular en cada parte de la app, y nadie ve datos ni botones de lo que no tiene.',
      'Lo que un usuario puede ver pero no editar se abre en gris, con quién lo puede cambiar.',
      '«Últimas acciones» de Inicio muestra solo lo de las partes de la app que cada uno ve.',
      'Facturas: la detracción que deposita el cliente se muestra aparte y ya no cuenta como abono.',
      'Guías: el motivo de traslado ofrece solo los que SUNAT acepta con los datos de la guía.',
      'Una lista que no carga dice por qué, en vez de «No hay datos disponibles».',
      'La campana suena una vez por tanda de avisos, con un sonido nuevo.',
      'Órdenes: los botones del Cobro tienen el mismo ancho.',
    ],
    arreglo: [
      'Guías: buscar por número vuelve a funcionar.',
      'Facturas: una factura pagada por encima de lo que recibe DAICOM, sin llegar al total, ya no sale «Pagado».',
      'Nota de crédito: lo que queda por cobrar ya no resta dos veces la detracción depositada.',
      'Facturas: la fila se actualiza sola cuando SUNAT acepta o rechaza una nota de crédito.',
    ],
  },
  {
    version: '3.11.7.0',
    fecha: '2026-12-07',
    nuevo: [
      'Facturas: «Exportar facturas» saca uno o varios meses seguidos, también de años distintos, de un cliente o de todos, y con los estados de cobro que se elijan.',
      'Los Excel de facturas y de precios salen listos para imprimir: A4 horizontal, todas las columnas en el ancho de la hoja y los títulos en cada página.',
      'Órdenes de servicio: también se adjunta la orden de compra, como en alquiler.',
    ],
    cambio: [
      'Órdenes: en Documentos, lo que se vincula, se sube o se quita se guarda con «Guardar orden», también al editar; «Cancelar» lo descarta.',
      'Facturas: el Excel dice qué suma cada columna de los totales.',
      'El mes 9 se escribe «setiembre» en toda la app.',
    ],
    arreglo: [
      'Órdenes: el N.° de una orden de compra o guía se escribe en su fila y ya no queda «S/N» si se elige el PDF antes.',
    ],
  },
  {
    version: '3.11.6.0',
    fecha: '2026-12-04',
    nuevo: [
      'Facturas: al subir de KeyFacil, cada factura se consulta sola en SUNAT, y lo que SUNAT no acepta queda en rojo en el panel de subidas.',
      'Facturas: una factura subida de KeyFacil se puede eliminar también si está anulada.',
      'Notas de crédito: al bajar una parte por monto se elige si el importe incluye IGV.',
    ],
    cambio: [
      'Panel de subidas: un bloque por tipo de tarea, más compacto. La firma QR y «Sacar de la nube» van en una sola fila por tanda, con su avance.',
      'Panel de subidas: lo que salió bien queda en una línea por tipo y se quita con la escobita.',
      'Panel de subidas: con un panel lateral abierto queda solo su barra de título, al costado.',
      'Revisar los Excel: «N por revisar» abre la cola. Los botones flotan abajo, sobre el PDF, y al aprobar o descartar se abre el siguiente.',
      'Vista previa de los formularios y PDF a pantalla completa: la ✕ va arriba y las acciones flotan abajo, sobre el PDF.',
      'Anular un certificado quita sus documentos pero deja la marca, el modelo y la serie del equipo.',
      'Subir de KeyFacil: «Agregar PDF» y «Quitar» quedan en el mismo lugar que en el formulario de la orden.',
    ],
    arreglo: [
      'Facturas: las de un mismo día salen por serie y número.',
      '«Exportar a Excel»: trae solo las facturas del listado, con las anuladas en gris y sin saldo. Lo pagado de más ya no baja lo que falta cobrar.',
      'Un archivo con un nombre largo ya no se rechaza al subirlo.',
      'La conversión de un Excel ya no retrocede ni marca 100 % antes de terminar.',
      'Al cambiar el voucher de un abono, el anterior se borra y el nuevo se nombra como los demás.',
    ],
  },
  {
    version: '3.11.5.0',
    fecha: '2026-12-02',
    nuevo: [
      'Facturas: «Exportar a Excel» baja las facturas de un mes con lo abonado y el saldo de cada una.',
      'Guías, Facturas y Documentos: «Imprimir» manda el PDF a la impresora sin descargarlo.',
      'Facturas: una factura subida de KeyFacil se puede anular con su motivo, y su estado en SUNAT se consulta desde «Ver información».',
      'Facturas: el filtro «Origen» muestra solo las emitidas en la plataforma o solo las subidas de KeyFacil.',
      'Abonos: la autodetracción, la que deposita DAICOM cuando el cliente pagó el total, se registra aparte y no suma a lo cobrado.',
      'La plataforma también abre en https://app.daicomperu.com.',
    ],
    cambio: [
      'Subir de KeyFacil: una sola pantalla para uno o varios PDF, que lee del PDF el cliente, la moneda, el tipo de cambio y la detracción.',
      'Los números de factura, guía y nota se muestran sin los ceros de relleno.',
      'Facturas: el filtro «Órdenes de» suma «Sin orden», y cada factura cae en una sola opción.',
      'Facturas: debajo de cada dato queda solo lo que se sale de lo normal.',
      'Abonos: la cuenta a la izquierda y el formulario a la derecha, que no se mueve. La forma de pago que no se puede elegir dice por qué.',
      'Órdenes: el menú dice «Generar ingreso» si la orden no tiene y «Imprimir» si lo tiene.',
      'Inicio: debajo de las Novedades dice cuántas más hay.',
    ],
    arreglo: [
      'Una ventana que no entra en la pantalla ya deja bajar hasta sus botones.',
      'Una factura ya no se puede subir dos veces escribiendo su número con ceros y sin ceros.',
      'Abonos: «Detracción» ya no se puede elegir en una factura que no lleva detracción.',
    ],
  },
  {
    version: '3.11.4.1',
    fecha: '2026-11-30',
    arreglo: [
      'Certificados: si la nube no recibe un documento, el panel de subidas dice qué pasó en vez de darlo por publicado.',
      'Certificados: si falla la publicación de un reemplazo, el certificado que ya estaba en la nube queda como estaba.',
      'Inicio: «Cobrado del mes» ya no cuenta las facturas a crédito que todavía no vencen.',
    ],
  },
  {
    version: '3.11.4.0',
    fecha: '2026-11-27',
    nuevo: [
      'Usuarios: se busca por nombre, usuario o correo y se filtra por rol.',
      'Empresa: cada sección tiene su propio enlace, y Atrás vuelve a la portada.',
    ],
    cambio: [
      'Inventario: las fotos de un equipo se ordenan arrastrándolas; la primera es la principal.',
      'Inventario: el certificado de un equipo se busca por número, muestra hasta cuándo vale y se vincula al guardar.',
      'Inventario, Clientes, Laboratorios, Equipos, Usuarios y Roles: cada fila tiene su menú, con el botón ⋮ y el clic derecho, como las demás listas.',
      'Equipos: los servicios de un equipo se ven en un panel al lado de la lista.',
      'Roles: los permisos se ven en un panel al lado, con Deshacer y Guardar, y se pregunta antes de perder cambios.',
      'Contraseñas: se escriben dos veces y se pueden ver, igual al crear un usuario, al restablecerla y en Mi perfil.',
      'Guías: el motivo se elige de una lista de sugerencias o se escribe.',
    ],
    arreglo: [
      'Guías: una guía nueva ya no copia el motivo escrito en la anterior.',
      'Inventario: las sugerencias del nombre de un equipo encuentran sin importar tildes ni mayúsculas.',
      'Servicios, Alquileres, Guías, Facturas y Documentos: al angostar la lista, Opciones ya no muestra el botón de otra columna.',
      'Roles: dos clics rápidos en distintos roles ya no muestran los permisos del otro.',
      'Usuarios: al crear uno, el navegador ya no llena el formulario con tu propia sesión.',
    ],
  },
  {
    version: '3.11.3.0',
    fecha: '2026-11-25',
    nuevo: [
      'Alquileres: acciones en lote; se marcan varios equipos y desde la barra o el menú se registra el inicio o la devolución, se deshace una devolución o se quita de la orden, en la misma ventana de lote de Certificados.',
      'Alquileres: un alquiler puede tener varias guías de retorno, cada una con su PDF.',
      'Alquileres e Inventario: cada equipo muestra su foto, marca, modelo, serie y certificado, y el alquiler cuenta sus días.',
      'Cotizaciones y valorizaciones: «Usar como plantilla» en el menú.',
      'Certificados: se pueden descargar varios a la vez.',
      'Formularios: al cerrar sin guardar se pregunta, y lo escrito hoy se puede recuperar, también en facturas, guías y notas.',
    ],
    cambio: [
      'Cobro: el panel de la orden muestra arriba el total y al final lo que falta cobrar.',
      'Cobro: la detracción se registra como un abono, y «Sin comprobante» se marca con su monto en el formulario de la factura.',
      'Alquileres: «Salió el» pasa a «Inicio», lo pone quien registra y puede ser a futuro; las fechas se corrigen en «Ver y editar».',
      'Alquileres: la lista se ve como la de Servicios, con los equipos devueltos y la cuenta de documentos.',
      'Facturas: el número es obligatorio al subir y el PDF se guarda con ese número.',
      'Guías y Facturas: el buscador busca por número, también por la serie sola.',
      'Inicio: cada tarjeta lleva a su lista con el mismo número, y sale «Te toca».',
      'Órdenes y Certificados: las píldoras se prenden de a una.',
      'Todas las listas empiezan con 30 filas.',
      'Inventario: la foto de la lista abre solo las fotos, y dice «Certificado» en vez de «Expediente».',
      'Las fotos de las listas cargan en chico, mucho más livianas.',
      'Al volver la conexión solo se recarga la lista que cambió.',
    ],
    arreglo: [
      'Desvincular una factura de una orden la borraba con su PDF y sus abonos; ahora solo la desvincula.',
      'Órdenes: «Falta Pago» no contaba las órdenes con una factura pagada y otra pendiente.',
      'Facturas: el estado se actualiza al editar el monto o al vincularla a una orden.',
      'Anular una orden suelta sus facturas, que se conservan con sus abonos.',
      'Reemplazar un PDF o una foto en Facturas, Órdenes e Inventario ya no pierde el anterior si algo falla.',
      'Guías mostraba solo 10 y sin el total.',
      'Ir al certificado desde Órdenes ahora lo busca.',
      'Un enlace a Inventario ya no se suma a los filtros que estaban puestos.',
      'El panel al lado de una lista ya no se sale de la pantalla ni corta la tabla.',
      'Editar una factura desde Cobro ya no pierde lo escrito.',
      'Una pregunta ya no se cierra sola si hay un aviso en pantalla.',
    ],
  },
  {
    version: '3.11.2.1',
    fecha: '2026-11-20',
    cambio: [
      'Inicio: «Falta emitir factura» y «Falta pago» cuentan lo mismo que las píldoras de Órdenes.',
    ],
    arreglo: [
      'Inicio: el pulso del mes y los vencimientos cuentan también las facturas emitidas sin orden y las subidas sueltas.',
    ],
  },
  {
    version: '3.11.2.0',
    fecha: '2026-11-20',
    nuevo: [
      'Inicio: tarjetas con lo pendiente, gráfico de certificados y facturas por mes, y las Novedades arriba.',
      'Facturas: «Anular» también sirve para una factura que no llegó a SUNAT o que SUNAT rechazó; antes se le pregunta a SUNAT si la tiene.',
      'Facturas y notas: si un reintento sale rechazado, la app le pregunta a SUNAT si ya la tenía y la deja aceptada o rechazada según su respuesta.',
      'Notas de crédito: se pueden reintentar solas, y su factura avisa cuando la nota no llegó a SUNAT.',
      'Certificados: la lista muestra la marca, el modelo y la serie del equipo.',
      'Cotizaciones, valorizaciones y facturas hechas desde una orden llevan el expediente del certificado, como la guía.',
      'Empresa y Mi perfil: los archivos se pueden arrastrar y soltar.',
    ],
    cambio: [
      'Facturación: lo que no llega a SUNAT ya no se reintenta solo; queda «No se envió», con su botón Reintentar y la fecha límite de SUNAT.',
      'Guías y bajas: al enviarlas se espera la respuesta de SUNAT unos segundos; si no llega, quedan «Sin respuesta de SUNAT» con el botón Preguntar.',
      'Ver información de facturas y guías muestra arriba, con su botón, lo que falta con SUNAT.',
      'Certificados: el número se ve con su tipo (ACR-1302) en toda la app; el código oficial sigue en el PDF, el QR y el portal.',
      'Certificados: se busca por número con o sin el tipo, o con el código oficial.',
      'Inventario: al vincular un certificado, si el número existe en varios tipos se elige cuál.',
      'Empresa y Mi perfil: cada sección se edita directo y se guarda por separado, y cambiar la contraseña tiene su propia ventana.',
      'Facturas y guías: «Descargar constancia de SUNAT» pasa a llamarse «Descargar CDR».',
    ],
    arreglo: [
      'Órdenes: al agregar equipos, alquiler ya no muestra la lista de servicio (ni al revés) cuando se abrió una antes.',
      'Mi perfil: al cambiar el nombre de usuario, subir Excel funciona sin volver a entrar.',
      'Facturas: el aviso de una baja sin respuesta de SUNAT ya no se repite cada vez que se abre Facturas.',
    ],
  },
  {
    version: '3.11.1.2',
    fecha: '2026-11-19',
    cambio: [
      'Certificados: se quita el botón «Nuevo Certificado».',
      'Usuarios: el nombre de usuario puede tener desde 3 letras.',
    ],
    arreglo: [
      'Certificado en la nube: equipo, laboratorio, marca, modelo y serie se ven bloqueados y ya no dejan hacer clic ni borrar.',
    ],
  },
  {
    version: '3.11.1.1',
    fecha: '2026-11-18',
    cambio: [
      'Órdenes y Certificados: al terminar una acción, sus certificados se desmarcan; los demás marcados siguen.',
    ],
    arreglo: [
      'Facturas y guías: al quedar aceptadas por SUNAT, su panel activa todas sus opciones sin tener que cerrarlo.',
      'Órdenes: la orden abierta ya no se cierra sola cuando la lista se actualiza, y los equipos marcados muestran sus opciones al día.',
      'Certificados: lo marcado ya no se desmarca solo cuando la lista se actualiza.',
    ],
  },
  {
    version: '3.11.1.0',
    fecha: '2026-11-18',
    nuevo: [
      'Certificados acreditados: se imprimen con su carátula, tomada de la hoja «DATOS CERTIFICADO» del Excel.',
      'En los acreditados, las tablas y los gráficos no se parten entre páginas, y las observaciones van numeradas antes del fin del certificado.',
      'Al subir el Excel, la opción «PDF sin plantilla», para imprimir en las hojas con membrete. Se descarga y no se guarda.',
      'Empresa: el sello del metrólogo, que sale en la hoja 1 junto a la firma y el QR.',
      '«Otro igual» también en cotizaciones, facturas y guías.',
    ],
    cambio: [
      'El sello, la firma y el QR van juntos al pie de la hoja 1, también en los no acreditados.',
      'Empresa: una sola plantilla por tipo de certificado, acreditado y no acreditado.',
      'El modal de acciones en lote dice qué va a pasar con cada certificado, y el botón «?» abre su ayuda.',
      'Órdenes, cotizaciones, facturas, guías y notas de crédito: las zonas se distinguen mejor, la fila elegida tiene el color de su panel y los botones van sin borde.',
    ],
    arreglo: [
      'Usuarios: con el apellido vacío, el aviso decía «Nombre es requerido».',
    ],
  },
  {
    version: '3.11.0.2',
    fecha: '2026-11-16',
    cambio: [
      'Facturación: «Ver información» de una factura o una guía se abre en un panel a la derecha, con su QR y las mismas opciones del menú.',
      'Al emitir una factura o una guía, ese mismo panel muestra cómo va ante SUNAT; al cerrarlo vuelve el panel de subidas.',
      'Órdenes → Cobro: con varias órdenes marcadas se ven el total y sus comprobantes, igual que al abrir una sola.',
      'Las filas de la factura y de la guía se ordenan arrastrándolas, como en la orden y la cotización.',
    ],
    arreglo: [
      'Facturación: al cambiar el tamaño de la ventana aparecían paneles en blanco al costado de la lista.',
      'Órdenes → Cobro: con órdenes de clientes distintos ya no se ofrece emitir ni subir una factura.',
      'El crédito al día vuelve a verse en verde azulado, distinto de lo que todavía no tiene factura.',
    ],
  },
  {
    version: '3.11.0.1',
    fecha: '2026-11-14',
    arreglo: [
      'Órdenes → Cobro: «Vincular a una factura que ya existe» muestra las facturas del cliente de la orden abierta, no las de la que se vio antes.',
      'Una factura solo se vincula a órdenes de su cliente; la subida sin cliente se puede vincular a cualquiera.',
      'Al agregar órdenes a un comprobante o documentos a una orden, la lista es siempre la del cliente elegido.',
    ],
  },
  {
    version: '3.11.0.0',
    fecha: '2026-11-14',
    nuevo: [
      'Facturación → Facturas: las facturas se emiten ante SUNAT desde la app, desde una o varias órdenes del mismo cliente o en blanco, con vista previa antes de emitir.',
      'La factura y la guía se emiten sin esperar: el formulario se cierra, el comprobante queda al costado mientras SUNAT responde y el avance sigue en el panel de subidas.',
      'Una factura se anula dentro de los 6 días de emitida; después, con una nota de crédito, que también sirve para rebajar una parte o corregir la descripción.',
      'La detracción se elige de la lista de códigos de SUNAT y va en soles aunque la factura sea en dólares.',
      'Facturas y Guías se filtran por rango de fechas y por cliente.',
      'Órdenes: «Cobro…» en el menú de la orden abre su panel, donde se emite la factura, se sube la de KeyFacil, se vincula una que ya existe, se cobra sin comprobante o se marca sin cargo.',
      'El panel de la derecha en Órdenes, Documentos y Facturación se ensancha arrastrando la barra; la primera vez se muestra cómo.',
      'En la cotización, cada ítem puede llevar el IGV incluido.',
      'Empresa: series de facturas y notas de crédito, cuenta de detracciones y las cuentas bancarias que salen en la factura.',
    ],
    cambio: [
      'Las facturas están en Facturación → Facturas, con su total y lo que falta cobrar.',
      'Lo que falta cobrar se muestra como una resta: total, notas de crédito, detracción y abonos.',
      'Factura, guía, cotización, valorización y orden usan el mismo formulario de tres paneles; la descripción sugiere servicios o equipos.',
      'El menú de la orden queda con lo de la orden; todo lo del cobro está en su panel.',
      'En pantalla chica, el panel de cobro se abre a pantalla completa.',
      'Las órdenes muestran su fecha en una columna cuando hay espacio.',
      'Al registrar un abono, el monto empieza vacío y «Pagar lo que falta» lo llena.',
      'Los registros internos sin comprobante pasan a llamarse INT1- e INT2-.',
      'Los datos de Empresa están ordenados por secciones.',
      'Al vincular una factura a una orden, primero salen las que se subieron sin cliente.',
    ],
    arreglo: [
      'Al subir una factura de KeyFacil, el aviso de la detracción mostraba 10 % en cualquier factura en dólares.',
    ],
  },
  {
    version: '3.10.0.0',
    fecha: '2026-11-12',
    nuevo: [
      'Facturación: las guías de remisión se emiten desde la app, desde una o varias órdenes del mismo cliente o en blanco, con vista previa antes de emitir.',
      'Si SUNAT no responde, la guía queda "Por enviar" con su número y se vuelve a mandar sola al abrir Guías o Inicio.',
      'Anular una guía sella su PDF como anulado; si falta darla de baja en SOL, queda en Tus pendientes hasta marcarla.',
      '"Ver información" de una guía muestra su estado, lo que respondió SUNAT, sus órdenes y el QR.',
      'Cada orden muestra sus guías de remisión en Documentos, y ahí se vincula otra guía del cliente o se sube una hecha fuera.',
      '"Descargar PDF" en Documentos y en Guías baja el archivo con el mismo nombre de su copia en el disco E.',
    ],
    cambio: [
      'En una orden guardada se cambian el equipo, el servicio y el laboratorio desde el panel del equipo; "Cambiar servicio" ya no está en su menú.',
      '"Corregir tipo" ofrece los mismos servicios que la orden y deja al equipo de la orden con el servicio elegido.',
      'Elegir en la orden un servicio de otro tipo de certificado corrige el tipo al guardar, con el número nuevo de esa serie.',
      'En alquiler, las guías de salida van como guías de remisión; la guía de retorno se sigue subiendo en PDF.',
    ],
    arreglo: [
      'La orden muestra el equipo y el laboratorio de su certificado; antes seguía con los anteriores si se cambiaban en Certificados.',
      'Un certificado en la nube ya no deja cambiar su equipo ni su laboratorio.',
    ],
  },
  {
    version: '3.9.0.1',
    fecha: '2026-11-10',
    nuevo: [
      'Cotizar y Valorizar en Órdenes: con una o varias órdenes del mismo cliente marcadas, se abre la cotización o la valorización ya llena con sus equipos.',
      'Descargar certificado en el menú del certificado: baja el PDF firmado con su nombre, no con el código del portal.',
    ],
    cambio: [
      'El número de las órdenes ya no lleva el año.',
      'El ingreso se arma al imprimirlo, con Guardar e imprimir o Imprimir ingreso; si ya existe, el menú dice Ver ingreso.',
    ],
    arreglo: [
      'En la cotización, el servicio elegido del catálogo queda marcado aunque se escriba más en el título.',
    ],
  },
  {
    version: '3.9.0.0',
    fecha: '2026-11-09',
    nuevo: [
      'Valorizaciones en Documentos: se hacen igual que la cotización, con su serie FV001, y también se guardan en el disco E del servidor.',
      'Una orden de servicio acepta cualquier servicio: cada equipo es una línea con su servicio, y el certificado se crea solo si el servicio lo lleva (calibración, paquete u operatividad).',
      'El ingreso se imprime desde la orden y guarda cada versión.',
      'La orden tiene su bloque de Documentos, también al crearla: cotizaciones y valorizaciones del cliente y, en alquiler, guías y órdenes de compra.',
      'Formas de pago con adelanto (100 % y 50 %) en la cotización y la valorización.',
    ],
    cambio: [
      'Crear y editar una orden, de servicio o de alquiler, se hace en un formulario que ocupa toda la pantalla y se guarda de una vez.',
      'La cotización se edita en un formulario que ocupa toda la pantalla, y una nueva ya trae el primer ítem.',
      'Al editar una cotización larga se ve cuánto falta y la pantalla ya no se congela.',
      'Las listas de documentos, órdenes y facturas cargan más rápido: la de documentos pesa un 89 % menos.',
      'Al vincular documentos a una orden solo aparecen los de su tipo, y si el cliente no tiene ninguno, se avisa.',
      'En Documentos, el PDF de una cotización o valorización se abre al lado de la lista si hay espacio; si no, ocupa toda la pantalla.',
      'Los montos de las facturas, los abonos, la liquidación, la detracción de cada orden y los precios del catálogo de Equipos se muestran con separador de miles (S/ 4,236.20).',
      'Los certificados de Antapaccay vuelven a la lista normal de Certificados.',
    ],
    arreglo: [
      'En la cotización, el calendario de la fecha se ve completo aunque el panel sea angosto.',
    ],
  },
  {
    version: '3.8.1.1',
    fecha: '2026-10-21',
    cambio: [
      'En una cotización con muchos ítems la pantalla ya no se congela al escribir ni al arrastrar.',
      'La pestaña de ítems se abre completa: mientras se prepara, la pestaña muestra un círculo de carga.',
      'La ventana de la cotización mantiene su tamaño al cambiar de pestaña.',
      'La lista de documentos se ordena por fecha y número.',
    ],
    arreglo: [
      'Al arrastrar un ítem hacia arriba, la lista se desplaza sola, igual que hacia abajo.',
    ],
  },
  {
    version: '3.8.1.0',
    fecha: '2026-10-20',
    nuevo: [
      'Al escribir un ítem de la cotización se busca en el catálogo de precios y se pone su precio estándar; el corporativo queda a un clic.',
      'Desde una cotización de servicio se crea la orden ya armada: un equipo por unidad, con su laboratorio y su tipo de certificado.',
      'En Equipos los precios se descargan en Excel, se llenan filtrando por servicio y se suben para actualizarlos.',
      'Cada equipo tiene el laboratorio que lo calibra: la orden y el certificado lo ponen solos al elegir el equipo.',
      'Una cotización hecha fuera del sistema se puede subir en PDF y toma el correlativo que sigue.',
      'Nuevos tipos de servicio en el catálogo: Verificación de operatividad y Alquiler (por día).',
    ],
    cambio: [
      'Cambiar el catálogo de equipos (crear, editar, borrar y subir precios) necesita el permiso "Editar Catálogo de Equipos"; sin él tampoco se crean equipos desde Órdenes ni Certificados.',
      'Las filas de la cotización y de la orden se ordenan arrastrándolas.',
      'El nombre de cada servicio del catálogo se arma solo con su tipo, su equipo y su detalle.',
      'En el PDF de la cotización las líneas son más suaves y el logo sale a su tamaño.',
    ],
  },
  {
    version: '3.8.0.4',
    fecha: '2026-10-16',
    nuevo: [
      'La cotización tiene su propio contacto: área o dependencia, persona, teléfono y correo, que ya no se copian del cliente.',
    ],
    cambio: [
      'En el PDF de la cotización los ítems van en un cuadro que llega al pie de la hoja, y los títulos de grupo salen en mayúsculas.',
      'Los términos y condiciones salen en dos columnas, más fáciles de leer.',
      'Los datos del cliente y las condiciones salen con su etiqueta al lado, y el PDF en negro.',
      'El plazo de entrega viene vacío y es opcional: si no se llena, no sale en el PDF.',
      'Al bajar por una lista larga de ítems, los botones para añadir y los títulos de columna quedan a la vista.',
    ],
  },
  {
    version: '3.8.0.3',
    fecha: '2026-10-15',
    nuevo: [
      'Cada ítem de una cotización se puede marcar como acreditado (PJLA); el PDF lo indica y agrega la leyenda de la acreditación.',
    ],
    cambio: [
      'La cotización sale con su formato controlado FORD-022 Rev. 2 y términos de confidencialidad y quejas según la ISO/IEC 17025.',
    ],
  },
  {
    version: '3.8.0.2',
    fecha: '2026-10-15',
    nuevo: [
      'En Cotizaciones, un clic en una fila muestra su PDF al lado de la lista; el ancho se ajusta arrastrando el divisor.',
      'Los ítems de una cotización se pueden agrupar bajo un título, y se numeran de corrido.',
      'Vista previa de la cotización antes de guardarla, desde donde también se guarda.',
      'Si se cierra la pestaña mientras se arma una cotización, al volver a abrirla se puede recuperar lo escrito.',
    ],
    cambio: [
      'El formulario de la cotización es más compacto: el comentario de cada ítem se agrega con su ícono.',
      'Los botones que abren un PDF aparte dicen "Abrir en otra pestaña".',
    ],
    arreglo: [
      'La cantidad y el precio de un ítem tienen tope: un número muy largo ya no se desborda ni sale en notación científica.',
    ],
  },
  {
    version: '3.8.0.1',
    fecha: '2026-10-14',
    nuevo: [
      'Al crear una cotización se ve el correlativo que va a tomar.',
    ],
    arreglo: [
      'El PDF de una cotización de un cliente con nombre largo ya no da error al abrirlo.',
    ],
  },
  {
    version: '3.8.0.0',
    fecha: '2026-10-14',
    nuevo: [
      'Cotizaciones desde la plataforma, de servicio o de alquiler, con su PDF listo para enviar.',
      'Cada cotización guarda una copia de su PDF en la carpeta de cotizaciones del disco E, ordenada por año y moneda.',
      'Las cotizaciones se filtran por número, tipo, fecha, cliente, estado y moneda.',
      'Anular una cotización sella su PDF como anulado, también en la copia del disco E.',
    ],
  },
  {
    version: '3.7.7.1',
    fecha: '2026-10-09',
    arreglo: [
      'Aprobar o descartar el PDF de un Excel se refleja en todas las pantallas abiertas: ya no queda como pendiente de revisar en las demás.',
    ],
  },
  {
    version: '3.7.7.0',
    fecha: '2026-10-06',
    nuevo: [
      'Los equipos de una orden de servicio se pueden marcar y trabajar desde la barra de selección, sin ir a Certificados.',
      'Con varios certificados u órdenes marcados se puede anular, restaurar, solicitar o cancelar firmas, eliminar de la nube, marcar sin comprobante o sin cargo y desvincular de la orden, todo de una vez.',
      'Menú de acciones con click derecho o con el botón ⋮ de cada fila en Certificados, Servicios y Alquileres.',
      'Una orden se puede vincular a una factura existente desde su menú.',
    ],
    cambio: [
      '"Acciones en lote" de la orden se reemplaza por marcar sus equipos y usar la barra; los equipos se muestran en un recuadro dentro de la orden.',
      'La barra de selección y el menú ofrecen las mismas acciones: lo que no corresponde no aparece y lo que todavía no se puede hacer se ve en gris.',
      'Eliminar de la nube sigue en segundo plano y cada certificado muestra su resultado en el panel de subidas.',
      'Anular varias órdenes es todo o nada: si alguna no se puede, se avisa cuál y por qué.',
      'En el panel de subidas, un Excel por revisar se distingue a simple vista de uno ya guardado.',
      'Todas las fechas se muestran en formato DD/MM/AAAA, sin importar el idioma del navegador.',
    ],
    arreglo: [
      'El vencimiento de una factura a crédito ya no deja elegir un día anterior a su emisión.',
      'Una factura a crédito con abono parcial ya no sale como pendiente en rojo antes de vencer.',
      'La fecha que se propone en abonos, cotizaciones y formatos de ingreso ya no salta al día siguiente desde las 7 de la noche.',
      'Una orden anulada ya no se puede marcar sin comprobante ni sin cargo.',
      'Anular un certificado ahora también quita su solicitud de firma.',
    ],
  },
  {
    version: '3.7.6.0',
    fecha: '2026-10-02',
    nuevo: [
      'Facturas a crédito: al subir el PDF se detectan la condición y el vencimiento, y se pueden marcar o corregir a mano.',
      'Píldora "A crédito" en Servicios y Alquileres con las órdenes cuya factura aún no vence.',
      'En Inicio, Vencimientos muestra las facturas a crédito vencidas y las que vencen en la semana.',
    ],
    cambio: [
      'Una factura a crédito no aparece en "Falta pago" ni en rojo hasta su vencimiento; si vence sin pago, vuelve a Deuda.',
      'El panel de facturas puede filtrar por estado "Crédito".',
    ],
  },
  {
    version: '3.7.5.3',
    fecha: '2026-10-02',
    arreglo: [
      'Firmar muchos certificados a la vez ya no deja la plataforma sin responder: los demás siguen trabajando y el lote termina antes.',
      'En Órdenes, la tabla de equipos se actualiza fila por fila mientras se firma, sin vaciarse.',
      'Si se corta la conexión mientras se firma o se convierte un Excel, el panel de subidas muestra cómo quedó cada tarea al reconectar.',
      'En Servicios, escribir en un filtro mientras llegan cambios ya no pierde la búsqueda.',
      'En Alquileres, la orden abierta ya no queda vacía al recargar la lista.',
      'En Servicios, guardar una factura ya no deja vacíos los equipos de la orden abierta.',
    ],
  },
  {
    version: '3.7.5.2',
    fecha: '2026-09-28',
    nuevo: [
      'Estado "Desactualizado (En Nube)": un certificado firmado al que se le reemplaza el Excel queda así en Certificados y en Órdenes hasta volver a firmarlo, y el cliente conserva el mismo QR.',
    ],
    arreglo: [
      'Un certificado firmado al que se le cambió el Excel ya no permite corregir el tipo ni cambiar el año de la fecha.',
      'Eliminar un certificado de la nube lo deja como estaba antes de firmar, y ya no se puede marcar como entregado sin documento firmado.',
      'El color del código en Certificados sigue el estado del certificado, y los publicados hace tiempo se ven en verde y ofrecen copiar su link.',
    ],
  },
  {
    version: '3.7.5.1',
    fecha: '2026-09-25',
    nuevo: [
      'Corregir tipo también está en Certificados: en la barra de selección, en el menú y en la ficha del certificado.',
    ],
    cambio: [
      '"Ver y editar" muestra en una sola pantalla el estado, la orden, quién creó el certificado y sus números anteriores, junto a los datos que se pueden cambiar.',
      'Los formularios de certificado, orden de servicio y alquiler tienen el mismo diseño, y lo que falta se crea con el botón + junto a cada campo.',
      'La fecha de emisión de un certificado firmado se puede corregir dentro del mismo año, porque el año va en su código.',
      'Se retiró la subida manual de PDF firmado del flujo anterior, y con ella el código azul de la lista.',
      'La lista de Certificados hace un 90% menos de consultas al cargar.',
      'Los mensajes de error muestran el motivo que da el servidor en todas las pantallas.',
    ],
    arreglo: [
      'Guardar un certificado ya no deshace una anulación, firma o solicitud de firma que otro hizo mientras estaba abierto.',
      'Firmar, publicar, anular, eliminar de la nube y pedir firma exigen su permiso también en el servidor.',
      'Si la sesión se cierra desde el servidor, la app vuelve al login con un aviso en vez de quedar vacía.',
      'Cerrar sesión funciona aunque el servidor ya no reconozca la sesión, y las subidas pendientes no pasan al siguiente usuario.',
    ],
  },
  {
    version: '3.7.5.0',
    fecha: '2026-09-24',
    nuevo: [
      'Se puede corregir el tipo de certificado de los equipos: toman el número de la serie correcta y el anterior queda a la vista junto al código.',
      'Los equipos de un alquiler pasan por reservado, en obra y devuelto: la salida se registra cuando el equipo sale y una devolución se puede deshacer.',
      'Al crear un alquiler la fecha de salida es opcional: sin ella el equipo queda reservado.',
      'Un equipo reservado se puede quitar de la orden, y anular un alquiler devuelve al inventario lo que no salió.',
    ],
    cambio: [
      'Crear una orden o agregarle equipos guarda todo o nada: si un equipo tiene un problema no se guarda ninguno, y su fila se marca en rojo con el motivo.',
      'En la lista de equipos de una orden nueva se corrigen el equipo, el laboratorio y el tipo en la misma fila, y junto a guardar se ve cuántos van de cada tipo.',
      'El número de cada certificado se muestra como estimado hasta guardar; si otro usuario tomó números mientras tanto, se avisa cuáles quedaron.',
      'En los alquileres, la salida, la devolución pactada y las observaciones se corrigen en la misma fila antes de guardar.',
      'Salida, devolución y estado se llaman igual en todas las pantallas de alquiler, e Inventario muestra "Reservado" para lo apartado que todavía no salió.',
      'Los errores al guardar dicen qué falta o qué pasó, en vez de "Fallo de conexión".',
      'El borrador de una orden de servicio recupera también el laboratorio y el tipo elegidos.',
      'Inventario hace un 75% menos de consultas al cargar, y abrir un alquiler trae un 60% menos de datos.',
    ],
    arreglo: [
      'Los certificados anulados ya no muestran un PDF que no existe y van al final de la tabla de la orden.',
      'El historial de viajes dice "No salió" en los alquileres anulados, en vez de "En obra".',
      'Elegir en un desplegable ya no hace una búsqueda de más al servidor.',
      'Los campos de equipo y laboratorio ya no aparecen como llenos al abrir Nuevo servicio o Nuevo certificado.',
    ],
  },
  {
    version: '3.7.4.4',
    fecha: '2026-09-23',
    nuevo: [
      'Se puede firmar el QR de los equipos de una orden desde su fila en Órdenes, junto a solicitar firmas y marcar entregados.',
    ],
    cambio: [
      'Cuando una orden tiene tres acciones o más, se agrupan en un menú para que el título de la fila se siga leyendo.',
      'Solicitar firmas desde Órdenes pide el mismo permiso que en Certificados.',
      'Al firmar por lote se ve qué certificados ya tienen la firma solicitada.',
      'La tarjeta de la orden en Certificados abre cada comprobante tocando su fila y muestra hasta tres por lista, con un acceso a la orden para ver el resto.',
      'La tarjeta de la orden solo avisa "Pendiente de pago" cuando ya hay una factura emitida.',
    ],
    arreglo: [
      'El total abonado de la tarjeta de la orden en certificados suma los soles y los dólares por separado.',
      'Los menús ya no se abren por debajo del panel de subidas.',
      'En modo oscuro se leen los títulos del modal de editar alquiler y se ven los bordes que antes desaparecían.',
      'Recargar la lista de Servicios vuelve a mostrar los equipos de la orden que estaba abierta.',
    ],
  },
  {
    version: '3.7.4.3',
    fecha: '2026-09-18',
    nuevo: [
      'El panel de facturas se puede filtrar por tipo: facturas o registros sin comprobante.',
    ],
    arreglo: [
      'Marcar una orden sin cargo, anularla o agregarle una factura ya no deja su registro interno de abonos suelto en el panel.',
      'Marcar varias órdenes a la vez ya no se detiene en la primera que falla: aplica las demás y avisa cuáles quedaron afuera y por qué.',
    ],
  },
  {
    version: '3.7.4.2',
    fecha: '2026-09-17',
    cambio: [
      'Subir un QR a la nube queda registrado en la actividad de Inicio, igual que quitarlo.',
      'El filtro de órdenes afectas a detracción dejó de mostrar las anuladas.',
    ],
    arreglo: [
      'Los contadores de las píldoras de Órdenes dejaron de incluir las órdenes sin cargo, así que el número coincide con lo que carga la lista.',
    ],
  },
  {
    version: '3.7.4.1',
    fecha: '2026-09-16',
    arreglo: [
      'Abrir el menú de una fila desde los tres puntos con otro menú abierto ya no lo cierra al instante.',
    ],
  },
  {
    version: '3.7.4.0',
    fecha: '2026-09-16',
    nuevo: [
      'Se pueden convertir Excels a PDF con membrete sin crear un certificado, desde el botón nuevo en Certificados.',
    ],
    cambio: [
      'El panel de subidas acompaña al Excel hasta que el PDF queda guardado, y el ícono de la fila lo sigue.',
      'El menú del clic derecho en Certificados tarda un 71% menos en abrirse.',
      'Los certificados no acreditados imprimen la hoja llamada IMPRESIÓN o IMPRIMIR, sin importar en qué lugar del libro esté.',
      'El visor ya no se cierra al aprobar: espera la confirmación, y si algo falla queda abierto para reintentar.',
      'Un PDF descartado queda a la vista en el panel hasta que se limpie, igual que uno cancelado.',
      'Se puede reintentar una conversión que falló, cuando el Excel salió de la carpeta del servidor.',
      'Los mensajes de error del panel de subidas entran en la fila; el detalle largo sale al pasar el mouse.',
    ],
    arreglo: [
      'Un certificado ya no puede quedar marcado como subido si el portal no llegó a publicarlo.',
      'Cancelar la subida de un QR la cancela de verdad; antes seguía subiendo por debajo.',
      'Cuando el PDF ya no está en el disco, Aprobar lo avisa y ofrece volver a convertir, en vez de abrir un visor vacío.',
      'En las acciones por lote, el botón para adjuntar de una fila bloqueada dejó de verse apagado.',
      'Los enlaces a los PDF abren igual entrando por la IP o por daicom.com.',
    ],
  },
  {
    version: '3.7.3.7',
    fecha: '2026-09-14',
    arreglo: [
      'Al editar una orden, cada equipo volvió a mostrar su dueño; desde la versión anterior decían todos "---".',
    ],
  },
  {
    version: '3.7.3.6',
    fecha: '2026-09-11',
    cambio: [
      'Editar un certificado dejó de pedir por separado los datos del cliente ya elegido: vienen con el certificado.',
    ],
  },
  {
    version: '3.7.3.5',
    fecha: '2026-09-11',
    cambio: [
      'Desplegar una orden pide entre un 63% y un 82% menos de datos: ahora trae solo sus equipos, y no la orden entera con sus facturas y cada certificado completo.',
      'Certificados carga un 21% más liviano: los datos que solo se ven al editar un certificado se piden al abrir el formulario.',
    ],
  },
  {
    version: '3.7.3.4',
    fecha: '2026-09-11',
    cambio: [
      'Cada orden de la lista dejó de arrastrar sus facturas completas: ahora lleva el número y si es fiscal, un 72% menos. Y las de servicio dejaron de recibir los datos de OC y valorizaciones, que son de alquiler. Entre las dos cosas la lista carga un 32% más liviana.',
    ],
  },
  {
    version: '3.7.3.2',
    fecha: '2026-09-11',
    arreglo: [
      'Al buscar en un desplegable, el cliente o equipo ya elegido aparecía entre los resultados aunque no coincidiera con lo buscado.',
    ],
  },
  {
    version: '3.7.3.1',
    fecha: '2026-09-11',
    cambio: [
      'La lista de Órdenes dejó de traer los equipos de cada orden, que ahora se piden al desplegarla: carga a la mitad de peso, y con filtros puestos hasta un 80% menos.',
      'Abrir el formulario de un certificado pasó de 6 pedidos al servidor a 1. Las listas de clientes, laboratorios y equipos se piden al abrir el desplegable, no al entrar a la pantalla, y quedan en memoria un minuto.',
      'Escribir en un desplegable hace un solo pedido al terminar de teclear, en vez de uno por letra.',
    ],
    arreglo: [
      'Catorce certificados se veían en naranja y decían "En Proceso" dentro de su orden sin tener el Excel cargado.',
    ],
  },
  {
    version: '3.7.3.0',
    fecha: '2026-09-11',
    nuevo: [
      'Los certificados se pueden marcar como entregados, con la fecha en que se entregaron.',
      'Desde una orden se marcan todos sus equipos de una sola vez.',
      'Al firmar se puede elegir la fecha del sello, para los certificados viejos que se vuelven a generar.',
    ],
    cambio: [
      'El estado de un equipo dentro de la orden ahora muestra si tiene firma solicitada y si ya se entregó.',
      'En Certificados, el ícono de la nube lleva un check cuando el certificado ya se entregó.',
    ],
    arreglo: [
      'Solicitar firmas desde una orden ya no permite volver a pedir la firma de un equipo que ya estaba notificado.',
      'Con una orden desplegada, sus equipos ahora se actualizan solos cuando alguien los cambia.',
    ],
  },
  {
    version: '3.7.2.0',
    fecha: '2026-09-09',
    nuevo: [
      'Se puede adjuntar un certificado que ya está en PDF: queda listo para firmar, sin pasar por el Excel.',
      'Las órdenes se anulan con sus equipos en un solo paso, y los certificados salen también de la nube.',
    ],
    cambio: [
      'Al adjuntar un archivo se elige si es el Excel para convertir o el PDF ya hecho.',
      'La ventana de carga en lote dice de que carpeta se toman los Excel y que hoja se imprime.',
    ],
  },
  {
    version: '3.7.1.7',
    fecha: '2026-09-09',
    cambio: [
      'Al editar una orden ya no se despliega sola la fila.',
    ],
    arreglo: [
      'La tabla de Órdenes se actualiza sola casi 9 veces más rápido cuando alguien cambia algo: refrescar una fila pasó de 1.8 segundos a 0.2.',
      'Abrir el editor de una orden pide 11 veces menos datos.',
      'Los cambios en alquileres y en las OC ahora se ven en la pantalla de todos, no solo en la de quien los hizo.',
    ],
  },
  {
    version: '3.7.1.6',
    fecha: '2026-09-09',
    cambio: [
      'Al subir varios Excel a la vez, los que esperan turno lo dicen en el panel.',
    ],
    arreglo: [
      'Subir o firmar muchos certificados a la vez ya no vuelve lenta la plataforma: una tanda de 200 avisos entre pantallas quedó en 4.',
      'Los íconos de Certificados ya no se quedan atrasados cuando la subida terminó bien.',
    ],
  },
  {
    version: '3.7.1.5',
    fecha: '2026-09-08',
    cambio: [
      'En los recuadros para subir el Excel, Enter confirma sin ir hasta el boton.',
    ],
    arreglo: [
      'Los Excel que piden contraseña ya se pueden subir; antes la carga se quedaba a medias sin avisar.',
      'Si falta la contraseña, la subida lo avisa enseguida en vez de intentarlo igual.',
    ],
  },
  {
    version: '3.7.1.2',
    fecha: '2026-09-04',
    nuevo: [
      'En Certificados se puede buscar por nombre del equipo, sin importar las tildes.',
    ],
  },
  {
    version: '3.7.1.1',
    fecha: '2026-09-04',
    arreglo: [
      'Los iconos de Certificados vuelven a seguir al certificado y no al panel de subidas.',
    ],
  },
  {
    version: '3.7.1.0',
    fecha: '2026-09-02',
    nuevo: [
      'En Clientes se puede copiar la razon social, el documento y la direccion con un boton.',
      'La marca de posible duplicado de un cliente se saca desde la misma tabla.',
      'Al subir un Excel o un QR, la fila muestra que esta en proceso y avisa si fallo.',
      'Si una subida falla, desde la misma fila se sube otro Excel o se vuelve a generar el QR.',
    ],
    cambio: [
      'La tabla de Clientes muestra la direccion, que antes solo se veia abriendo el cliente.',
      'Al filtrar por cliente se ve el documento debajo del nombre.',
      'El boton de reintentar del panel de subidas ya no aparece solo al pasar el mouse.',
    ],
    arreglo: [
      'La direccion que trae SUNAT ya no pierde el interior, la oficina ni el piso.',
      'Buscar un cliente por RUC ya no crea uno repetido del que ya estaba con el nombre largo.',
      'Al buscar por documento el aviso dice si el cliente se creo, se actualizo, o conviene revisarlo.',
      'Al crear un cliente desde una orden o un certificado queda seleccionado solo.',
      'Despues de subir un QR el icono deja de quedarse unos segundos como si no se hubiera subido.',
    ],
  },
  {
    version: '3.7.0.1',
    fecha: '2026-08-21',
    arreglo: [
      'Al cancelar la edicion de un equipo ya no parpadean los campos en rojo mientras se cierra.',
    ],
  },
  {
    version: '3.7.0.0',
    fecha: '2026-08-21',
    nuevo: [
      'Inicio muestra los vencimientos de patrones e inventario, con lo mas urgente primero.',
      'Patrones e inventario se revisan solos una vez por dia, y el boton de recargar los revisa al momento.',
      'Se ven los cobros sin comprobante del mes, que antes no aparecian en ningun lado.',
      'Ordenes sin cargo, para equipo propio o cortesia, sin factura interna ni abono de cero.',
    ],
    cambio: [
      'Pulso del mes: las facturas por mes son barras y el mes en curso se marca aparte.',
      'Los avisos de abajo se tocan para abrir el panel, y los que hay que resolver quedan fijos.',
      'Cuando se suben o firman varios certificados de una, sale un solo aviso agrupado.',
      'Los buscadores de equipos, clientes y laboratorios buscan en toda la base, y en equipos tambien por marca.',
    ],
    arreglo: [
      'Las fotos de inventario y los PDF abren igual entrando por IP o por daicom.com.',
      'Los formularios ya no quedan en rojo al guardar o cancelar.',
      'Cambiar la contrasena ahora avisa si salio bien o que falto.',
    ],
  },
  {
    version: '3.6.0.0',
    fecha: '2026-08-13',
    nuevo: [
      'Panel de notificaciones con filtros, avisos en vivo y aviso en la campana.',
      'Permisos por accion: se puede delegar gestion de usuarios y roles sin ser administrador.',
      'Mantenimiento (solo admin): cerrar sesiones, recargar pantallas y escanear expedientes.',
      'Inventario con filtros como Ordenes y Certificados, incluidos los avanzados.',
      'Se pueden subir los Excel con macros (.xlsm), no solo .xlsx.',
    ],
    cambio: [
      'La pantalla de permisos quedo separada en dos: las pantallas por un lado, las acciones por otro.',
      'Login con mensajes claros cuando algo falla.',
      'Mi Perfil rehecho: los datos se editan directo y la contrasena quedo en su propia tarjeta.',
      'Lista de inventario rehecha: miniatura del equipo, indicador de expediente y acceso al historial de viajes.',
      'La moneda dejo de estar en la orden y pasa a cada factura, asi una orden puede tener soles y dolares.',
    ],
    arreglo: [
      'Los filtros de las tablas ya no se pisan entre si cuando escribis rapido.',
    ],
  },
]
