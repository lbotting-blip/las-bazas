# Las Bazas

Anotador de puntos para jugar a **Las Bazas**, también conocido como La Podrida. Se abre desde el celular o la compu, no hay que crear una cuenta y anda sin internet.

### [Abrir el anotador](https://lbotting-blip.github.io/las-bazas/)

<p>
  <img src="capturas/nueva.png" width="32%" alt="Pantalla para armar una partida: cantidad de jugadores, nombres y quién reparte">
  <img src="capturas/planilla.png" width="32%" alt="Planilla de una partida de cuatro jugadores en la ronda 9 de 15">
  <img src="capturas/ranking.png" width="32%" alt="Ranking de jugadores con partidas ganadas, jugadas y porcentaje de cumplimiento">
</p>

## Qué hace

- Arma la planilla según cuántos juegan, de 2 a 10 personas.
- Avisa quién reparte, quién es mano y cuántas cartas tocan en cada ronda.
- Calcula los puntos a medida que se anotan las bazas pedidas y las hechas.
- Permite deshacer, cortar la partida antes del final y seguir después una que quedó por la mitad.
- Guarda las partidas y arma un ranking de jugadores.

## Cómo se juega

Se juega con un mazo de póker de 52 cartas. En cada ronda, cada jugador dice cuántas bazas va a hacer y después intenta cumplirlo.

**Rondas:** 1, 2, 3, 4, 5, 6, 7, 7 sin triunfo, 7, 6, 5, 4, 3, 2 y 1 cartas por persona. Con 8 jugadores el máximo baja a 6 cartas, y con 9 o 10 baja a 5, para que alcance el mazo.

**Puntos:**

| Resultado | Puntos | Ejemplo |
| --- | --- | --- |
| Cumplió lo que pidió | 10 + las bazas que hizo | Pidió 2 e hizo 2: 12 |
| No cumplió | Solo las bazas que hizo | Pidió 2 e hizo 3: 3 |

### Reglas opcionales

Se prenden al crear cada partida:

- **No puede dar justo:** la suma de lo pedido no puede ser igual a las cartas repartidas. No corre en las rondas de 1 carta.
- **Jackpot:** quien pide más de la mitad de las bazas y cumple suma 20 + las bazas que hizo, en vez de 10. Corre desde la primera ronda de 4 cartas hasta la segunda de 4.
- **Restar:** quien no cumple suma las bazas que hizo menos 10.
- **Una sin triunfo por jugador:** se juegan tantas rondas sin triunfo como jugadores, para que a cada uno le toque ser mano una vez.
- **No más de 3 pases seguidos:** quien pidió 0 en tres rondas seguidas tiene que pedir al menos 1 en la siguiente.

## Instalarlo en el celular

Tocá **Agregar al inicio del celu**, debajo del botón Empezar. En Android se abre el cartel para instalarlo y, si el navegador no lo permite, aparecen los pasos. En iPhone aparecen siempre los pasos. Queda con su ícono, como cualquier aplicación.

## Ranking de jugadores

El ranking muestra cuántas partidas ganó y jugó cada persona, y qué porcentaje de las veces cumplió lo que pidió.

- **Sin clave**, cuenta las partidas de ese dispositivo.
- **Con la clave de una familia**, todos los dispositivos ven el mismo ranking y se actualiza cada vez que alguien termina una partida. Si no hay internet, la partida se sube cuando vuelve la conexión.

El botón **Editar** del ranking de la familia permite elegir quiénes aparecen, para jugar con otras personas sin sumarlas. Pide una contraseña aparte, que revisa la base de datos. Las partidas no se borran.

Quien tiene la clave puede ver y modificar los resultados de esa familia, así que conviene compartirla solo entre ustedes. Ni la clave ni la contraseña están en este repositorio.

## Para programar

Es una página estática en HTML, CSS y JavaScript, sin dependencias ni paso de compilación.

| Archivo | Para qué sirve |
| --- | --- |
| `index.html` | Toda la aplicación |
| `sw.js` | Hace que ande sin internet |
| `manifest.webmanifest` e íconos | Permiten instalarla |
| `fonts/` | Tipografías y sus licencias |

Para probarla en tu compu:

```sh
git clone https://github.com/lbotting-blip/las-bazas.git
cd las-bazas
python3 -m http.server 8000
```

Después abrí `http://localhost:8000`. Lo que se sube a `main` se publica solo con GitHub Pages.

<details>
<summary><b>Usar tu propio ranking compartido</b></summary>

<br>

Los resultados se guardan en Cloud Firestore. Para tener tu propia base:

1. Creá un proyecto en [Firebase](https://console.firebase.google.com/) y adentro una base de Firestore en modo producción.
2. Publicá estas reglas, cambiando `TU-CLAVE` por una clave larga y difícil de adivinar, en minúsculas y con guiones, y `TU-CONTRASEÑA` por la contraseña para editar el ranking, en minúsculas y sin acentos:

   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{db}/documents {
       match /familias/TU-CLAVE/partidas/{id} {
         allow read: if true;
         allow create, update: if id.size() <= 30
           && request.resource.data.mod == request.time
           && (request.resource.data.keys().hasOnly(['mod', 'del'])
             || (request.resource.data.keys().hasOnly(['mod', 'names', 'pts', 'hits', 'rounds', 'created'])
               && request.resource.data.names is list
               && request.resource.data.names.size() >= 2
               && request.resource.data.names.size() <= 10
               && request.resource.data.names.join('').size() <= 200
               && request.resource.data.pts.size() == request.resource.data.names.size()
               && request.resource.data.hits.size() == request.resource.data.names.size()
               && request.resource.data.rounds is int
               && request.resource.data.rounds <= 30
               && request.resource.data.created is int));
       }
       match /familias/TU-CLAVE/ajustes/ranking {
         allow read: if true;
         allow create, update: if request.resource.data.keys().hasOnly(['mod', 'si', 'no'])
           && request.resource.data.mod == request.time
           && request.resource.data.si is list
           && request.resource.data.si.size() <= 300
           && request.resource.data.no is list
           && request.resource.data.no.size() <= 300
           && getAfter(/databases/$(db)/documents/familias/TU-CLAVE/llave/editar).data.mod == request.time;
       }
       match /familias/TU-CLAVE/llave/editar {
         allow create, update: if request.resource.data.keys().hasOnly(['mod', 'clave'])
           && request.resource.data.mod == request.time
           && request.resource.data.clave == 'TU-CONTRASEÑA';
       }
     }
   }
   ```

3. En `index.html`, poné el ID de tu proyecto en `PROJECT`.
4. Entrá a tu página con `#familia-TU-CLAVE` al final de la dirección. No subas la clave ni la contraseña a un repositorio público.

</details>

## Créditos

Las tipografías son Familjen Grotesk y Reenie Beanie, con licencia SIL Open Font License. Los textos de las licencias están en [`fonts/`](fonts/).
