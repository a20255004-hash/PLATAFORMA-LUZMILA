/** Eventos futuros: tipos y listas de "cosas por alistar" ya pensadas. diasAntes = con cuántos días conviene tenerlo resuelto. */
export const TIPOS_EVENTO: [string, string, string][] = [
  ['playa', '🏖️', 'Playa'], ['viaje', '✈️', 'Viaje'], ['salida', '🎉', 'Salida con amigas'], ['cumple', '🎂', 'Cumpleaños'], ['paseo', '🥾', 'Paseo al aire libre'], ['otro', '📌', 'Otro plan'],
]
export const CATS_ITEM: [string, string][] = [['llevar', '🎒 Llevar'], ['comprar', '🛍️ Comprar'], ['hacer', '✅ Hacer'], ['reservar', '📞 Reservar']]

type P = [string, string, number][]
const BASE: P = [['Confirmar con quién voy, el lugar y la hora', 'hacer', 5], ['Cargador y celular cargado', 'llevar', 1], ['Efectivo y DNI', 'llevar', 1]]
export const PLANTILLAS: Record<string, P> = {
  playa: [
    ['Confirmar con quién vamos y a qué hora salimos', 'hacer', 5], ['Ver cómo llegar y cuánto cuesta el pasaje', 'hacer', 5], ['Aftersun o crema hidratante', 'comprar', 4],
    ['Protector solar', 'comprar', 3], ['Traje de baño', 'llevar', 3], ['Toalla', 'llevar', 2], ['Sandalias o chancletas', 'llevar', 2], ['Sombrero o gorra', 'llevar', 2], ['Lentes de sol', 'llevar', 2],
    ['Botella de agua', 'llevar', 1], ['Snacks y algo rico para compartir', 'comprar', 1], ['Ropa para cambiarme', 'llevar', 1], ['Bolsa para la ropa mojada', 'llevar', 1],
    ['Cargador y power bank', 'llevar', 1], ['Efectivo y DNI', 'llevar', 1], ['Revisar el clima', 'hacer', 1],
  ],
  viaje: [
    ['DNI o pasaporte a la mano', 'llevar', 10], ['Pasajes', 'reservar', 14], ['Alojamiento', 'reservar', 14], ['Hacer un presupuesto del viaje', 'hacer', 12], ['Avisar a mi familia el itinerario', 'hacer', 3],
    ['Descargar mapas sin conexión', 'hacer', 2], ['Ropa para cada día', 'llevar', 2], ['Medicinas y lo de uso diario', 'llevar', 2], ['Cargador, power bank y audífonos', 'llevar', 1], ['Efectivo, DNI y tarjetas', 'llevar', 1],
  ],
  salida: [
    ['Confirmar hora y lugar con todas', 'hacer', 2], ['Elegir qué me voy a poner', 'hacer', 2], ['Plata para la salida', 'llevar', 1], ['Pensar cómo regreso a casa', 'hacer', 1], ['Avisar en casa a dónde voy', 'hacer', 1], ['Celular cargado', 'llevar', 1],
  ],
  cumple: [
    ['Pensar el regalo', 'hacer', 7], ['Comprar el regalo', 'comprar', 4], ['Tarjeta o mensaje escrito', 'hacer', 2], ['Envolver el regalo', 'hacer', 1], ['Confirmar asistencia y hora', 'hacer', 3], ['Elegir mi ropa', 'hacer', 2], ['Pensar cómo llego y cómo regreso', 'hacer', 1],
  ],
  paseo: [
    ['Salir con luz de día y avisar a alguien mi ruta y hora de regreso', 'hacer', 2], ['Zapatillas cómodas', 'llevar', 2], ['Agua suficiente', 'llevar', 1], ['Protector solar', 'comprar', 3], ['Abrigo ligero', 'llevar', 1], ['Snacks', 'comprar', 1], ['Linterna o celular cargado', 'llevar', 1], ['Revisar el clima', 'hacer', 1],
  ],
  otro: BASE,
}
