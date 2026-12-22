# Mesa Club

Plataforma web de juegos de mesa en español. Incluye dominó y póker Texas Hold’em con salas para 2 a 4 jugadores, y billar de carambola para dos jugadores. Hay práctica contra rivales automáticos.

## Iniciar

Requiere Node.js 20 o posterior. Desde esta carpeta ejecuta

```sh
npm start
```

Abre http://localhost:3000. Para jugar desde otro dispositivo de la misma red, abre la dirección IP del equipo servidor con el puerto 3000, si el firewall lo permite. El puerto se puede cambiar mediante la variable de entorno `PORT`.

## Jugar

En **Mi personaje** puedes elegir piel, peinado, color de cabello, vestuario y accesorios. Guarda el aspecto para mostrarlo en las mesas. El póker muestra a los jugadores y un crupier ilustrado. El navegador conserva el aspecto guardado para recuperar el personaje cuando se reinicia el servidor.

- Pulsa un juego y elige **Practicar** para jugar contra un rival automático.
- Para jugar con otras personas, crea una sala y comparte su código de seis dígitos. El anfitrión inicia la partida cuando haya al menos dos jugadores.
- Las salas públicas también aparecen en el catálogo de salas.
- En dominó selecciona una ficha y el extremo donde quieras colocarla. Se roba del montón si no hay jugadas disponibles.
- En póker las ciegas son 5 y 10 fichas. Cada partida reparte una mano con subidas de 10 fichas. Las fichas son virtuales y carecen de valor monetario.
- En póker pulsa **Pedir reparto** para ver al crupier repartir las cartas.
- En billar toca la mesa o ajusta la dirección y la fuerza. Golpea las dos bolas restantes con tu bola para marcar. Gana quien llegue a cinco puntos.

## Verificación y alcance

Ejecuta `npm test` para comprobar los motores de juego.

Este prototipo guarda sesiones, salas y estadísticas en memoria. Al reiniciar el servidor se pierden. El perfil de invitado se vincula al navegador mediante un identificador local. No incluye cuentas verificadas, pagos ni infraestructura de producción. Al abandonar una sala se cierra para todos.
