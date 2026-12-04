# PuntoTIC · Red Municipal de Puntos Vive Digital y Aulas Digitales

**Alcaldía Municipal de Acacías — Secretaría de las TIC (Meta, Colombia)**

Plataforma institucional (**SIVID / PuntoTIC**) para la gestión operativa, registro de atenciones presenciales, directorio ciudadano, préstamo de salas, control de impresiones, capacitaciones, portal ciudadano, auditoría forense y analítica integral de los Puntos Vive Digital (PVD) y Aulas Digitales del municipio de Acacías.

---

## Documentación Técnica y Operativa

El repositorio incluye el paquete completo de documentación institucional en [`docs/README_DOCUMENTACION.md`](./docs/README_DOCUMENTACION.md):

1. [Especificación de Requerimientos de Software (SRS)](./docs/01_especificaciones_requerimientos_srs.md)
2. [Arquitectura y Diagramas de Diseño (SAD)](./docs/02_arquitectura_diagramas_diseno.md)
3. [Modelo y Diccionario de Base de Datos (DER)](./docs/03_modelo_base_datos_diccionario.md)
4. [Manual de Despliegue y Mantenimiento en VPS](./docs/04_manual_despliegue_vps_alcaldia.md)
5. [Manual de Usuario para Funcionarios](./docs/05_manual_usuario_funcionarios.md)
6. [Seguridad, Habeas Data y Auditoría Forense](./docs/06_seguridad_habeas_data_auditoria.md)
7. [Certificación de Calidad y Pruebas (QA)](./docs/07_certificacion_calidad_qa.md)

---

## Módulos Principales

* **Panel Analítico (Dashboard & PDF):** KPIs de atenciones totales y ciudadanos únicos por sede/zona/período, desglose demográfico y exportación de informe gráfico en PDF.
* **Registro de Visitas:** Flujo diferenciado para Puntos Vive Digital (trámites y conectividad) y Aulas Digitales (atención ágil escolar/rural).
* **Directorio Ciudadano:** Búsqueda instantánea por documento o nombre, caracterización sociodemográfica y gestión de perfiles.
* **Préstamo de Salas y Auditorios:** Agenda, participantes, estados de solicitud y registro rápido de asistentes.
* **Control de Impresiones:** Trazabilidad de copias e impresiones gratuitas por ciudadano y sede.
* **Capacitaciones y Cursos:** Inscripción ciudadana desde el portal público y seguimiento administrativo.
* **Exportación Institucional:** Reportes personalizados en Excel (`.xlsx`), CSV y plantilla oficial `GTIC-F-16`.
* **Resiliencia PWA Offline-First:** Service Worker y cola de sincronización local para operación en sedes rurales con conectividad intermitente.
* **Auditoría y RBAC:** Control de acceso por roles/permisos (Spatie Permission) y bitácora inmutable de cambios.

---

## Stack Tecnológico

* **Backend:** Laravel 13 (`^13.17`) · PHP `>= 8.3` (producción PHP `8.4`)
* **Frontend:** Inertia.js 2 + React 18 + TypeScript
* **Estilos:** Tailwind CSS 3 + Lucide React
* **Visualización:** Recharts · jsPDF + html2canvas
* **Exportaciones:** PhpSpreadsheet / Maatwebsite Excel

---

## Puesta en Marcha en Desarrollo

### Requisitos
* PHP `>= 8.3` con extensiones `pdo`, `sqlite`/`mysql`, `gd`, `intl`, `zip`
* Composer `>= 2.x`
* Node.js `>= 20.x` y NPM

### Instalación local
```bash
# 1. Instalar dependencias PHP y JavaScript
composer install
npm install

# 2. Configurar variables de entorno
cp .env.example .env
php artisan key:generate

# 3. Configurar base de datos en .env (MySQL o SQLite) y ejecutar migraciones + seeders
# Opcional: definir SEED_DEFAULT_PASSWORD en .env para los usuarios base de desarrollo
php artisan migrate --seed

# 4. Compilar frontend e iniciar entorno de desarrollo
npm run build
php artisan serve
npm run dev
```

### Pruebas y verificación
```bash
# Suite automatizada PHPUnit (usa SQLite :memory: según phpunit.xml)
php artisan test

# Verificación de tipos TypeScript y build de producción
npm run build
```

---

## Despliegue Continuo (CI/CD)

El repositorio cuenta con pipelines automatizados en `.github/workflows/`:

* **CI (`ci.yml`):** En cada Pull Request o rama secundaria valida higiene (sin `.env`, llaves ni volcados `.sql`), sintaxis PHP 8.4, compilación TypeScript + Vite y suite PHPUnit (`50` pruebas).
* **CD (`deploy.yml`):** Cada integración aprobada en `main` compila el frontend (`public/build`), ejecuta las pruebas, sincroniza código y assets compilados al servidor de producción (`https://registrospvd.acacias.gov.co/`), refresca cachés de Laravel y verifica respuesta `HTTP 200`.

---

## Flujo de Contribución y Ramas (`Alcaldia-Acacias`)

Este repositorio sigue las políticas de desarrollo de la Oficina TIC de la Alcaldía de Acacías:

* `main` es exclusivamente la rama de producción. **Está prohibido realizar `push` directo a `main`.**
* Todo cambio debe realizarse en una rama alternativa documentada y enviarse mediante **Pull Request** para revisión y aprobación de los administradores (`@SantiagoV323` y `@alxBlues`).
* Antes de enviar un PR, verificar que `php artisan test` y `npm run build` ejecuten sin errores y que no se incluyan archivos `.env`, credenciales ni artefactos temporales.
