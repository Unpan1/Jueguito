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
- En billar mantén el clic en cualquier parte de la mesa. El taco se carga hacia atrás hasta la potencia máxima y puedes seguir apuntando mientras sostienes el clic. Al soltar, golpea con la potencia acumulada. En Efecto pulsa la bola para darle corrida, retroceso o efecto lateral. El marcador de arriba muestra las carambolas de cada jugador. Golpea las dos bolas restantes con tu bola para marcar. Gana quien llegue a cinco puntos.
- Cada juego guarda su propio nivel y su XP en este navegador, empezando en nivel 0. Hasta el nivel 10 cada nivel cuesta 100 XP. Desde el nivel 11 el costo sube de a 100 XP cada 10 niveles. Cada partida da 50 XP base, o más si el rival es de un nivel mucho más alto. El nivel y la barra de XP se ven en el catálogo y en la mesa.
- Las monedas son globales y se ven arriba del cuadro de juego. Empiezan en 100, se guardan en este navegador y cambian al ganar o perder cualquier partida.
- En billar se oye el golpe del taco, el choque entre bolas y el rebote en la banda. El volumen sigue la fuerza del impacto. La mesa de carambola no tiene troneras.

## Verificación y alcance

Ejecuta `npm test` para comprobar los motores de juego.

Este prototipo guarda sesiones, salas y estadísticas en memoria. Al reiniciar el servidor se pierden. El perfil de invitado se vincula al navegador mediante un identificador local. No incluye cuentas verificadas, pagos ni infraestructura de producción. Al abandonar una sala se cierra para todos.
