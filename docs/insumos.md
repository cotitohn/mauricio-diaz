# Insumos: cada afirmación y de dónde sale

Fuente principal: respuestas de Mau del 2026-12-01 (mandan sobre el brief). La redacción de la línea, la bio, los problemas y las preguntas es de FACTORY y está marcada en `docs/pendientes.md`.

## Identidad

| Afirmación en la web | Respaldo |
| --- | --- |
| El nombre visible es Mauricio Diaz, sin segundo nombre ni apellido materno | «Nombre canónico: Mauricio Diaz» |
| Oficio: Ingeniero de producto / Product Engineer | «Título: Ingeniero de producto» y el ajuste de esta entrega |
| Fundador de CotitoHN Autonomous Digital Studio | «Servicios (como fundador de CotitoHN)» y el nombre completo del estudio pedido en esta entrega |
| Nacionalidad: Honduras | Ajuste de esta entrega: nationality Honduras. No hay ciudad |
| BTP en Informática | «Formación: BTP en Informática» |
| Certificado de una academia de programadores de un año | La misma respuesta de formación. No hay nombre de institución |
| Conocimientos sólidos de backend, bases de datos y frontend | La misma respuesta de formación |

## Servicios y mercado

| Afirmación en la web | Respaldo |
| --- | --- |
| Software a medida | «consultoría y desarrollo de software a medida» |
| Consultoría | La misma respuesta |
| Agentes de IA, como servicio del estudio, sin organigrama interno | «servicios con agentes de IA» y «NO mostrar equipo de agentes en detalle» |
| Clientes de cualquier país, incluidos los de habla inglesa y Europa | «Mercado: todos los países, incluidos los de habla inglesa y Europa» |
| La web está en español y en inglés por ese mercado | La misma respuesta |
| Busca proyectos y consultoría | «Busca: proyectos y consultoría» |

## Stack del plano

| Nodo | Respaldo |
| --- | --- |
| App móvil: Flutter y Dart | «Stack: Flutter y Dart para móvil» |
| Web: React y TypeScript, «últimamente» | «últimamente React y el ecosistema TypeScript» |
| Datos: PostgreSQL | «PostgreSQL, Docker, etc.» |
| Infraestructura: Docker | La misma respuesta |
| El orden Cliente, Producto, App móvil, Web, Datos, Infraestructura, Agentes de IA, Entrega | Ajuste de esta entrega a lo confirmado. ERP, SAP Business One, .NET y microservicios no se publican |

## Contacto y perfiles

| Afirmación en la web | Respaldo |
| --- | --- |
| WhatsApp +504 3395-7261 y `https://wa.me/50433957261` | «Contacto principal: WhatsApp +504 3395-7261 (wa.me/50433957261)» |
| El mensaje va con `encodeURIComponent` | Pedido de esta entrega. Hay un texto en español y otro en inglés |
| No hay correo, formulario ni otro canal | «No hay canal secundario confirmado» |
| LinkedIn `https://www.linkedin.com/in/mauriciodiazhn/` | sameAs confirmado |
| GitHub `https://github.com/cotitohn` | sameAs confirmado, cuenta personal |
| Portafolio del estudio `https://cotitohn.github.io/` | Pedido de esta entrega. No entra en `sameAs` |
| `sameAs` del JSON-LD: solo LinkedIn y GitHub | «Ningún otro perfil» |

## Lo que la página dice que no publica

| Afirmación en la web | Respaldo |
| --- | --- |
| Trabaja en repositorios privados bajo acuerdos de confidencialidad | «Casos: NO hay casos publicables (trabajo en repos privados bajo NDA)» |
| No hay sección de casos, ni clientes, ni cifras | La misma respuesta y el ajuste de esta entrega |
| No hay retrato; hay monograma | «Retrato: pendiente. Usar el monograma» |
| No hay testimonios ni métricas | «NO mostrar testimonios ni métricas» |
| No hay Vera Universe | «NO mostrar Vera Universe» |
| No hay analítica | «SIN analítica hasta que Mau elija» |

## Datos que no vienen de una frase de Mau

| Dato | De dónde sale |
| --- | --- |
| Semilla del monograma `362517468` | `id` público de `GET https://api.github.com/users/cotitohn`, leído en el build. Si falla, semilla fija `20161201` |
| Bitácora `cotitohn/demos-locales` | API pública del repo: descripción «Sitios de demostración de CotitoHN (barbería y taller, datos ficticios)», URL del repo, Pages `https://cotitohn.github.io/demos-locales/` comprobada en el build, fecha de push |
| Bitácora `cotitohn/cotitohn.github.io` | API pública: descripción «Portafolio de CotitoHN Autonomous Digital Studio», URL del repo, Pages `https://cotitohn.github.io/` comprobada en el build, fecha de push |
| Versión `1.0.0` | `package.json` de este sitio |
| Fecha de build | Día UTC del build |
| Peso del primer load y KB de JS | Medidos sobre el HTML, el CSS, las fuentes, el favicon y el monograma de `/es/` después del build |
| Paleta | Concepto de plano. No hay logo. Está en pendientes |

La bitácora dice en la página que esas entradas no son casos de clientes. La descripción de `demos-locales` ya dice que los datos son ficticios.
