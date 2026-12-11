'use strict';
// 7.94 · Iconos de armadura (pedido de Sergio: «en la enciclopedia de armaduras salen armaduras repetidas y en el
// inventario no sale el icono correcto»). 6zz9zz0_armaduras.js da a cada armadura su icono dibujado con la propia pieza
// (['ap_gear', id], por clase), pero solo a las que ya existían al cargarse ese archivo. Las de nivel 400-700 (h_31…f_55)
// y las que se añadan después se crean más tarde y se quedaban con el icono genérico del tier 15 (todas iguales).
// Aquí, antes de montar la hoja de iconos (70_main), toda armadura sin icono propio recibe el suyo.
if (typeof apGearIcon === 'function' && typeof AP_CLASSES !== 'undefined')
  for (const it of Object.values(ITEMS)) if (it && it.t === 'armor' && !(Array.isArray(it.icon) && it.icon[0] === 'ap_gear')) { it.icon = ['ap_gear', it.id]; for (const c of AP_CLASSES) UI_ICONS.push('ap_gear:' + it.id + ':' + c); }
