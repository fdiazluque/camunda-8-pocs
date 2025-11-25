# LAB-001: Hello World - Guía Conceptual Completa

**Para personas sin conocimientos previos de Camunda**

---

## 📚 Índice

1. [¿Qué es Camunda y BPMN?](#qué-es-camunda-y-bpmn)
2. [¿Qué Resuelve Este Lab?](#qué-resuelve-este-lab)
3. [Arquitectura Detallada](#arquitectura-detallada)
4. [Componentes Explicados](#componentes-explicados)
5. [Flujo de Ejecución Paso a Paso](#flujo-de-ejecución-paso-a-paso)
6. [Demostración y Verificación](#demostración-y-verificación)
7. [Lecciones Clave](#lecciones-clave)

---

## 🎓 ¿Qué es Camunda y BPMN?

### Camunda 8
Camunda 8 es una **plataforma de orquestación de workflows** (flujos de trabajo). Piensa en ello como un "director de orquesta" que coordina diferentes tareas que deben ejecutarse en un orden específico.

**Analogía:** Imagina que estás coordinando la entrega de un paquete:
1. Alguien hace el pedido
2. El almacén empaqueta el producto
3. El mensajero lo recoge
4. Se entrega al cliente
5. Se envía confirmación

Camunda **orquesta** este proceso: asegura que cada paso se complete antes del siguiente, maneja errores, y mantiene registro de todo.

### BPMN (Business Process Model and Notation)
BPMN es un **lenguaje visual estándar** para dibujar procesos de negocio. Es como un diagrama de flujo, pero con reglas específicas que las computadoras pueden entender y ejecutar.

**Elementos básicos:**
- 🔵 **Círculos**: Eventos (inicio, fin)
- 🔷 **Rectángulos**: Tareas que se ejecutan
- 🔶 **Rombos**: Decisiones (if/else)
- ➡️ **Flechas**: Secuencia de ejecución

---

## 🎯 ¿Qué Resuelve Este Lab?

### Problema de Negocio (Simplificado)
Queremos un **servicio de saludos multiidioma**:
- Un usuario proporciona su nombre
- Opcionalmente, selecciona un idioma
- El sistema genera un saludo personalizado
- El sistema registra cuándo se creó el saludo

### ¿Por Qué Usar Camunda Para Esto?
En un sistema real, este sería solo UN paso de un proceso más grande. Por ejemplo:
1. Usuario se registra
2. **Generar saludo de bienvenida** ← Este lab
3. Enviar email
4. Crear perfil
5. Notificar al equipo

Camunda asegura que todos estos pasos:
- Se ejecuten en orden
- Se recuperen de errores
- Sean monitoreables
- Sean escalables

### Objetivo Pedagógico
Este lab enseña los **fundamentos** de Camunda:
- Cómo crear un workflow simple
- Cómo implementar un "worker" (trabajador)
- Cómo conectar código TypeScript con Zeebe
- Cómo monitorear la ejecución

---

## 🏗️ Arquitectura Detallada

### Vista General del Sistema

```
┌─────────────────────────────────────────────────────────────┐
│                    CAMUNDA 8 STACK                           │
│                                                               │
│  ┌──────────────┐  ┌─────────────┐  ┌──────────────┐       │
│  │   Zeebe      │  │  Operate    │  │  Tasklist    │       │
│  │ (Motor de    │  │ (Monitoreo) │  │ (Tareas     │       │
│  │  Workflows)  │  │             │  │  Humanas)    │       │
│  └──────┬───────┘  └──────┬──────┘  └──────┬───────┘       │
│         │                 │                  │               │
│         └─────────────────┼──────────────────┘               │
│                           │                                  │
│                  ┌────────▼─────────┐                        │
│                  │  Elasticsearch   │                        │
│                  │  (Almacenamiento)│                        │
│                  └──────────────────┘                        │
└─────────────────────────────────────────────────────────────┘
                           │
                           │ gRPC (Puerto 26500)
                           │
                ┌──────────▼──────────┐
                │   TU APLICACIÓN     │
                │   (Workers)         │
                │                     │
                │  ┌───────────────┐  │
                │  │ SayHelloWorker│  │
                │  │               │  │
                │  │ ┌───────────┐ │  │
                │  │ │ Greeting  │ │  │
                │  │ │ Service   │ │  │
                │  │ └───────────┘ │  │
                │  └───────────────┘  │
                └─────────────────────┘
```

### Componentes del Sistema

#### 1. **Zeebe** (El Cerebro)
- **Qué es:** Motor de workflow de alto rendimiento
- **Responsabilidades:**
  - Ejecutar procesos BPMN
  - Gestionar el estado de cada instancia
  - Distribuir tareas a workers
  - Persistir todo en Elasticsearch
- **Puerto:** 26500
- **Protocolo:** gRPC (muy eficiente)

#### 2. **Operate** (Los Ojos)
- **Qué es:** Interfaz web de monitoreo
- **Uso:** Ver procesos en ejecución, depurar, resolver incidencias
- **Puerto:** 8081
- **Credenciales:** demo/demo

#### 3. **Tasklist** (Para Humanos)
- **Qué es:** Interfaz para tareas manuales
- **Uso:** Asignar tareas a personas (no usado en este lab)
- **Puerto:** 8082

#### 4. **Elasticsearch** (La Memoria)
- **Qué es:** Base de datos de búsqueda
- **Uso:** Almacena histórico de ejecuciones, permite búsquedas rápidas
- **Puerto:** 9200

#### 5. **Tu Worker** (El Ejecutor)
- **Qué es:** Servicio TypeScript que hace el trabajo real
- **Responsabilidades:**
  - Conectarse a Zeebe
  - Pedir trabajos del tipo "say-hello"
  - Ejecutar la lógica de negocio
  - Devolver resultados

---

## 🧩 Componentes Explicados

### 1. Diagrama BPMN (`workflow.bpmn`)

```xml
<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions ...>
  <bpmn:process id="hello-world-process">

    <!-- Evento de inicio -->
    <bpmn:startEvent id="StartEvent_1">
      <bpmn:outgoing>Flow_1</bpmn:outgoing>
    </bpmn:startEvent>

    <!-- Tarea de servicio -->
    <bpmn:serviceTask id="SayHello" name="Say Hello"
                       zeebe:type="say-hello">
      <bpmn:incoming>Flow_1</bpmn:incoming>
      <bpmn:outgoing>Flow_2</bpmn:outgoing>
    </bpmn:serviceTask>

    <!-- Evento de fin -->
    <bpmn:endEvent id="EndEvent_1">
      <bpmn:incoming>Flow_2</bpmn:incoming>
    </bpmn:endEvent>

  </bpmn:process>
</bpmn:definitions>
```

**Explicación:**
- `process id="hello-world-process"`: Identificador único del proceso
- `serviceTask`: Tarea que ejecuta un worker externo
- `zeebe:type="say-hello"`: Los workers con tipo "say-hello" toman esta tarea
- `Flow_1`, `Flow_2`: Conexiones entre elementos

**Representación Visual:**
```
(●)───────>[ Say Hello ]───────>(●)
Start       Service Task        End
```

### 2. Worker (`say-hello-worker.ts`)

**Propósito:** Conectarse a Zeebe y procesar tareas del tipo "say-hello"

```typescript
export function createSayHelloWorker(
  client: ZBClient,
  greetingService: GreetingService = new GreetingService()
) {
  return client.createWorker<SayHelloInput, SayHelloOutput>({
    // Tipo de tarea que este worker puede procesar
    taskType: 'say-hello',

    // Función que se ejecuta por cada trabajo
    taskHandler: async (job) => {
      // 1. Log de activación
      logJobActivated('say-hello', job.key, job.variables);

      // 2. Extraer variables de entrada
      const { name, language } = job.variables;

      // 3. Validar entrada
      if (!name || name.trim() === '') {
        return job.error('VALIDATION_ERROR', 'Name is required');
      }

      // 4. Llamar servicio de negocio
      const result = greetingService.createGreeting(name, language);

      // 5. Preparar salida
      const output = {
        greeting: result.message,
        timestamp: result.timestamp,
      };

      // 6. Completar el trabajo con éxito
      logJobCompleted('say-hello', job.key, output);
      return job.complete(output);
    },

    // Configuración del worker
    timeout: 10000,         // 10 segundos máximo por trabajo
    maxJobsToActivate: 5,   // Procesar hasta 5 trabajos en paralelo
    pollInterval: 1000,     // Preguntar por trabajos cada segundo
  });
}
```

**Ciclo de Vida de un Job:**

```
1. Worker pregunta: "¿Hay trabajos de tipo 'say-hello'?"
   ↓
2. Zeebe responde: "Sí, aquí tienes uno con variables: {name: 'Alice', language: 'en'}"
   ↓
3. Worker valida la entrada
   ↓
4. Worker llama al servicio de negocio
   ↓
5. Worker devuelve resultado: {greeting: 'Hello, Alice!', timestamp: '...'}
   ↓
6. Zeebe marca el trabajo como completado y continúa el proceso
```

### 3. Servicio de Negocio (`greeting-service.ts`)

**Propósito:** Lógica de negocio pura, sin dependencia de Camunda

```typescript
export class GreetingService {
  private greetings: Record<SupportedLanguage, string> = {
    en: 'Hello',
    es: '¡Hola',
    fr: 'Bonjour',
  };

  createGreeting(
    name: string,
    language: string = 'en'
  ): GreetingResult {
    // Usar inglés si el idioma no es soportado
    const safeLanguage = this.isSupportedLanguage(language)
      ? language
      : 'en';

    // Construir mensaje
    const greeting = this.greetings[safeLanguage];
    const message = `${greeting}, ${name}!`;

    // Retornar resultado
    return {
      message,
      timestamp: new Date().toISOString(),
    };
  }
}
```

**¿Por qué separar el servicio del worker?**

| Concepto | Razón |
|----------|-------|
| **Testabilidad** | Puedes testear la lógica sin Camunda |
| **Reusabilidad** | El servicio puede usarse en otros contextos |
| **Separación de responsabilidades** | Worker = orquestación, Service = negocio |
| **Mantenibilidad** | Cambios de negocio no afectan la integración |

### 4. Tipos (`greeting.types.ts`)

```typescript
// Variables de entrada que recibe el worker
export interface SayHelloInput {
  name: string;
  language?: string;
}

// Variables de salida que devuelve el worker
export interface SayHelloOutput {
  greeting: string;
  timestamp: string;
}

// Idiomas soportados
export type SupportedLanguage = 'en' | 'es' | 'fr';

// Resultado del servicio de negocio
export interface GreetingResult {
  message: string;
  timestamp: string;
}
```

**Beneficios de TypeScript:**
- Autocompletado en el IDE
- Errores en tiempo de compilación
- Documentación integrada
- Refactoring seguro

---

## 🔄 Flujo de Ejecución Paso a Paso

### Escenario: Crear un saludo en español para "Fernando"

#### **Paso 1: Desplegar el Proceso**

```bash
npm run deploy
```

**Qué sucede:**
1. El script lee `workflow.bpmn`
2. Se conecta a Zeebe (localhost:26500)
3. Zeebe valida el BPMN
4. Zeebe guarda la definición del proceso
5. Zeebe le asigna una "Process Key"

**Resultado en Zeebe:**
```
✓ Proceso "hello-world-process" versión 1 desplegado
  Process Key: 2251799813685249
```

#### **Paso 2: Iniciar el Worker**

```bash
npm start
```

**Qué sucede:**
1. Worker se conecta a Zeebe
2. Se registra como manejador del tipo "say-hello"
3. Empieza a hacer polling (preguntar) cada 1 segundo
4. Queda esperando trabajos

**Logs del Worker:**
```
🚀 LAB-001 is running!
Workers started successfully: say-hello
Workers are polling for jobs...
```

#### **Paso 3: Crear una Instancia del Proceso**

```bash
npm run start-instance
# O con variables personalizadas:
NAME="Fernando" LANGUAGE="es" npm run start-instance
```

**Qué sucede:**
1. El script se conecta a Zeebe
2. Crea una nueva instancia de "hello-world-process"
3. Zeebe asigna un "Process Instance Key" único
4. Zeebe guarda las variables de entrada

**En Zeebe (internamente):**
```javascript
{
  processDefinitionKey: "2251799813685249",
  processInstanceKey: "2251799813685251",  // Único para esta instancia
  variables: {
    name: "Fernando",
    language: "es"
  },
  state: "ACTIVE",
  currentElement: "StartEvent_1"
}
```

#### **Paso 4: Zeebe Ejecuta el Start Event**

**Qué sucede:**
1. Zeebe ve que la instancia está en el Start Event
2. Sigue la flecha de secuencia hacia "Say Hello"
3. Ve que es un Service Task de tipo "say-hello"
4. Crea un "Job" para ese tipo

**En Zeebe (internamente):**
```javascript
{
  job: {
    key: "2251799813685258",
    type: "say-hello",
    processInstanceKey: "2251799813685251",
    variables: {
      name: "Fernando",
      language: "es"
    },
    state: "ACTIVATABLE",  // Listo para ser tomado
  }
}
```

#### **Paso 5: Worker Toma el Job**

**Qué sucede:**
1. Worker hace polling: "¿Hay jobs de tipo 'say-hello'?"
2. Zeebe responde: "Sí, aquí tienes uno"
3. Zeebe marca el job como "ACTIVATED"
4. Worker recibe los datos

**Logs del Worker:**
```
[info] Job activated
{
  worker: "say-hello",
  jobKey: "2251799813685258",
  variables: {
    name: "Fernando",
    language: "es"
  }
}
```

#### **Paso 6: Worker Ejecuta la Lógica**

**Qué sucede:**

```typescript
// 1. Valida entrada
if (!name || name.trim() === '') {
  return job.error('VALIDATION_ERROR', 'Name is required');
}
// ✓ Validación pasa

// 2. Llama al servicio
const result = greetingService.createGreeting("Fernando", "es");
// result = { message: "¡Hola, Fernando!", timestamp: "2025-11-26T00:15:00.000Z" }

// 3. Prepara output
const output = {
  greeting: "¡Hola, Fernando!",
  timestamp: "2025-11-26T00:15:00.000Z"
};

// 4. Completa el job
return job.complete(output);
```

**Logs del Worker:**
```
[info] Job completed
{
  worker: "say-hello",
  jobKey: "2251799813685258",
  output: {
    greeting: "¡Hola, Fernando!",
    timestamp: "2025-11-26T00:15:00.000Z"
  }
}
```

#### **Paso 7: Zeebe Recibe la Completación**

**Qué sucede:**
1. Zeebe marca el job como "COMPLETED"
2. Zeebe añade las variables de salida a la instancia
3. Zeebe mueve el "token" a End Event
4. Zeebe completa la instancia

**En Zeebe (internamente):**
```javascript
{
  processInstanceKey: "2251799813685251",
  variables: {
    // Variables originales
    name: "Fernando",
    language: "es",
    // Variables añadidas por el worker
    greeting: "¡Hola, Fernando!",
    timestamp: "2025-11-26T00:15:00.000Z"
  },
  state: "COMPLETED",  // ¡Proceso terminado!
  endTime: "2025-11-26T00:15:00.000Z"
}
```

#### **Paso 8: Ver en Operate**

1. Abrir http://localhost:8081
2. Login: demo/demo
3. Ir a "Instances"
4. Buscar por Instance Key: 2251799813685251

**Lo que ves:**

```
Process: hello-world-process v1
Status: ✓ Completed
Duration: 852ms

Variables:
  name: "Fernando"
  language: "es"
  greeting: "¡Hola, Fernando!"
  timestamp: "2025-11-26T00:15:00.000Z"

Flow:
  [●]──✓──>[Say Hello]──✓──>[●]
  Start   Completed       End
```

---

## ✅ Demostración y Verificación

### Verificación 1: Tests Unitarios

```bash
npm run test:unit
```

**Qué verifica:**
- ✅ GreetingService genera saludos correctos en cada idioma
- ✅ Worker valida entradas correctamente
- ✅ Worker maneja errores apropiadamente
- ✅ Edge cases están cubiertos

**Resultado esperado:**
```
Test Suites: 2 passed
Tests: 28 passed
Coverage: 100%
```

**Qué demuestra:** El código funciona correctamente de forma aislada

### Verificación 2: Deployment

```bash
npm run deploy
```

**Qué verifica:**
- ✅ El BPMN es válido
- ✅ Zeebe está accesible
- ✅ El proceso se despliega sin errores

**Resultado esperado:**
```
✓ Deployment successful!
  Process ID: hello-world-process
  Version: 1
  Process Key: 2251799813685249
```

**Qué demuestra:** La integración con Zeebe funciona

### Verificación 3: Ejecución End-to-End

**Paso 1:** Iniciar worker
```bash
npm start
```

**Paso 2:** En otra terminal, crear instancia
```bash
npm run start-instance
```

**Qué verifica:**
- ✅ Worker se conecta correctamente
- ✅ Worker recibe y procesa el job
- ✅ La instancia se completa exitosamente
- ✅ Las variables se propagan correctamente

**Resultado esperado:**
```
Worker logs:
  [info] Job activated
  [info] Job completed { greeting: "Hello, World!" }

Instance creation logs:
  ✅ Process instance created!
  Instance Key: 2251799813685251
```

**Qué demuestra:** El flujo completo funciona correctamente

### Verificación 4: UI de Operate

**Paso 1:** Abrir http://localhost:8081

**Paso 2:** Login con demo/demo

**Paso 3:** Navegar a "Instances"

**Qué verifica:**
- ✅ Las instancias aparecen en la UI
- ✅ El estado es visible (Active/Completed)
- ✅ Las variables son accesibles
- ✅ El flujo visual se actualiza

**Resultado esperado:**
![Captura de Operate mostrando instancia completada]

**Qué demuestra:** El monitoreo y visibilidad funcionan

### Verificación 5: Múltiples Idiomas

```bash
# Inglés
NAME="Alice" LANGUAGE="en" npm run start-instance

# Español
NAME="Carlos" LANGUAGE="es" npm run start-instance

# Francés
NAME="Marie" LANGUAGE="fr" npm run start-instance
```

**Qué verifica:**
- ✅ El worker maneja diferentes idiomas
- ✅ El servicio selecciona el saludo correcto
- ✅ Múltiples instancias pueden ejecutarse simultáneamente

**Resultado esperado:**
```
Instance 1: greeting: "Hello, Alice!"
Instance 2: greeting: "¡Hola, Carlos!"
Instance 3: greeting: "Bonjour, Marie!"
```

**Qué demuestra:** La lógica de negocio es correcta y versátil

---

## 🎓 Lecciones Clave

### 1. Workflows Como Código

**Aprendido:**
- Los workflows se definen en BPMN (estándar visual)
- Se ejecutan en un motor especializado (Zeebe)
- Son independientes del código de negocio

**Beneficio:** Separación entre orquestación y lógica

### 2. Workers Externos

**Aprendido:**
- Los workers son servicios independientes
- Se conectan a Zeebe para pedir trabajo
- Pueden escalarse horizontalmente
- Pueden estar en diferentes tecnologías

**Beneficio:** Flexibilidad y escalabilidad

### 3. Observabilidad

**Aprendido:**
- Operate proporciona visibilidad completa
- Se puede ver el estado en tiempo real
- El histórico se mantiene en Elasticsearch
- Debugging es visual, no requiere logs

**Beneficio:** Troubleshooting simplificado

### 4. Manejo de Errores

**Aprendido:**
- Errores de validación → BPMN Errors (recuperables)
- Errores técnicos → Incidents (requieren intervención)
- Zeebe mantiene el estado durante errores
- Se puede reintentar después de corregir

**Beneficio:** Resiliencia integrada

### 5. Testing en Capas

**Aprendido:**
- Unit tests: Lógica aislada
- Integration tests: Flujo completo con Zeebe
- Ambos son necesarios
- Alta cobertura es esencial

**Beneficio:** Confianza en el código

### 6. Separación de Responsabilidades

**Aprendido:**
- Worker: Interacción con Zeebe
- Service: Lógica de negocio
- Types: Contratos de datos
- BPMN: Definición del proceso

**Beneficio:** Código mantenible y testeable

---

## 📊 Comparación: Con vs Sin Camunda

### Escenario: Sistema de Onboarding

#### Sin Camunda (Código Tradicional)

```typescript
async function onboardUser(user: User) {
  // 1. Crear cuenta
  await createAccount(user);

  // 2. Enviar email de bienvenida
  try {
    await sendWelcomeEmail(user);
  } catch (error) {
    // ¿Qué hacer? ¿Reintentar? ¿Cuántas veces?
    // ¿Registrar en DB? ¿Notificar a alguien?
  }

  // 3. Configurar preferencias
  await setupPreferences(user);

  // 4. Asignar al equipo
  await assignToTeam(user);

  // ¿Qué pasa si algo falla en el medio?
  // ¿Cómo veo el progreso de cada usuario?
  // ¿Cómo sé cuántos usuarios están en cada paso?
}
```

**Problemas:**
- ❌ No hay visibilidad del estado
- ❌ Manejo de errores manual y propenso a bugs
- ❌ No hay reintentos automáticos
- ❌ Difícil escalar pasos individualmente
- ❌ No hay métricas integradas
- ❌ Cambiar el flujo requiere cambiar código

#### Con Camunda

```
BPMN:
[Start] → [Create Account] → [Send Email] → [Setup Prefs] → [Assign Team] → [End]
```

```typescript
// Worker para cada paso
createWorker('create-account', async (job) => {
  await createAccount(job.variables.user);
  return job.complete();
});

createWorker('send-email', async (job) => {
  await sendWelcomeEmail(job.variables.user);
  return job.complete();
});

// etc...
```

**Beneficios:**
- ✅ Visibilidad completa en Operate
- ✅ Manejo de errores automático
- ✅ Reintentos configurables
- ✅ Cada worker puede escalarse independientemente
- ✅ Métricas y dashboards incluidos
- ✅ Cambiar el flujo es visual (BPMN)

---

## 🚀 Aplicaciones Reales

### Este patrón básico se usa en:

1. **E-commerce**
   - Procesamiento de órdenes
   - Gestión de devoluciones
   - Envío y tracking

2. **Fintech**
   - Aprobación de préstamos
   - KYC (Know Your Customer)
   - Procesamiento de pagos

3. **Healthcare**
   - Admisión de pacientes
   - Procesamiento de recetas
   - Programación de citas

4. **Logística**
   - Gestión de entregas
   - Optimización de rutas
   - Tracking de paquetes

5. **HR**
   - Onboarding de empleados
   - Procesamiento de nómina
   - Gestión de permisos

---

## 🎯 Próximos Pasos

Ahora que entiendes LAB-001, estás listo para:

### LAB-002: Gateways
- Decisiones (if/else)
- Rutas alternativas
- Lógica condicional

### LAB-003: Tareas Paralelas
- Ejecución simultánea
- Sincronización
- Optimización de rendimiento

### LAB-004: Eventos
- Timers (esperas)
- Mensajes (comunicación entre procesos)
- Señales (broadcast)

---

## 📚 Recursos Adicionales

### Documentación Oficial
- [Camunda 8 Docs](https://docs.camunda.io/)
- [BPMN 2.0 Specification](https://www.omg.org/spec/BPMN/2.0/)
- [zeebe-node Client](https://github.com/camunda-community-hub/zeebe-client-node-js)

### Tutoriales Recomendados
- [Camunda Academy](https://academy.camunda.com/)
- [Get Started with Camunda 8](https://docs.camunda.io/docs/guides/)

### Comunidad
- [Camunda Forum](https://forum.camunda.io/)
- [Camunda GitHub](https://github.com/camunda/)

---

## ❓ Preguntas Frecuentes

### ¿Por qué no simplemente usar código normal?
- **Visibilidad:** Con Camunda ves el estado en tiempo real
- **Resiliencia:** Manejo de errores automático
- **Auditoría:** Histórico completo de ejecuciones
- **Escalabilidad:** Workers independientes que escalan por separado

### ¿Es overkill para procesos simples?
- Para 1-2 pasos: Probablemente sí
- Para 3+ pasos con errores posibles: No
- Para procesos críticos de negocio: Definitivamente no

### ¿Qué pasa si Zeebe se cae?
- El estado se persiste en disco
- Al reiniciar, recupera todo
- No se pierde ninguna instancia
- Los workers se reconectan automáticamente

### ¿Puedo cambiar el BPMN sin re-desplegar código?
- Sí, si solo cambias el flujo
- No, si añades nuevos tipos de tareas
- Los workers son independientes del BPMN

### ¿Cuánto escala?
- Zeebe maneja millones de instancias
- Workers escalan horizontalmente
- Sin límite práctico para la mayoría de casos

---

**¡Felicidades! Ahora entiendes completamente cómo funciona LAB-001 y Camunda 8.** 🎉

Para cualquier pregunta, revisa el README.md principal o consulta PROGRESS.md para ver el estado completo del proyecto.
