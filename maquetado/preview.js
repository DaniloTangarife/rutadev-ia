// Interacciones del prototipo: no simulan respuestas de un modelo real.
const input = document.querySelector('#message');
const messages = document.querySelector('#messages');
const feedback = document.querySelector('#feedback');
const example = messages.innerHTML;
document.querySelectorAll('[data-prompt]').forEach(button => button.addEventListener('click', () => {
  input.value = button.dataset.prompt;
  input.focus();
}));
document.querySelector('#new-chat').addEventListener('click', () => {
  messages.replaceChildren();
  input.value = '';
  feedback.textContent = 'Nueva conversación de maqueta. No se envían datos.';
  input.focus();
});
document.querySelector('#example-chat').addEventListener('click', () => {
  messages.innerHTML = example;
  feedback.textContent = 'Prototipo: no envía mensajes a un modelo.';
});
document.querySelector('#chat-form').addEventListener('submit', event => {
  event.preventDefault();
  if (!input.value.trim()) return;
  const item = document.createElement('div');
  item.className = 'msg user';
  item.textContent = 'Tú: ' + input.value.trim();
  messages.append(item);
  feedback.textContent = 'Mensaje añadido al prototipo. La respuesta real requiere la versión conectada.';
  input.value = '';
  input.focus();
});
