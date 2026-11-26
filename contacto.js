'use strict';
const consulta = document.querySelector('#consulta');
consulta.addEventListener('submit', event => {
  event.preventDefault();
  const values = new FormData(consulta);
  const fields = [['nombre','Nombre'], ['telefono','Teléfono'], ['correo','Correo'], ['empresa','Empresa'], ['zona','Localidad']];
  const lines = ['Hola, Grupo Lexur. Mi consulta es por ' + values.get('motivo') + '.'];
  for (const [key, label] of fields) {
    const value = values.get(key).trim();
    if (value) lines.push(label + ': ' + value);
  }
  lines.push('', values.get('mensaje').trim());
  window.location.href = 'https://wa.me/5492216169558?text=' + encodeURIComponent(lines.join('\n'));
});
