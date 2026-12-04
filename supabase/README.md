# Configuración de Supabase para EFMA (Academia Online FENAV)

Sigue estos 4 pasos (toma menos de 5 minutos) para conectar EFMA a tu proyecto de Supabase:

## 1. Crear proyecto en Supabase
1. Entra a [supabase.com](https://supabase.com) y crea un proyecto gratuito (región recomendada para Venezuela/LATAM: **US East - N. Virginia** o **São Paulo**).
2. Ve a **Project Settings → API** y copia:
   - `Project URL`
   - `anon` / `public` key

## 2. Configurar variables locales
Crea un archivo `.env.local` en la raíz del tema (`fenav-page/.env.local`) basado en `.env.example`:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-clave-anon-publica
```

## 3. Ejecutar el esquema SQL y el pensum oficial
En el **SQL Editor** de Supabase:
1. Abre y ejecuta el contenido completo de `supabase/migrations/001_efma_schema.sql`.
2. Abre y ejecuta el contenido completo de `supabase/migrations/002_efma_fase2.sql` (Portal de Iglesias, Prácticas/Portafolio, Aportes y Certificados).
3. Abre y ejecuta el contenido completo de `supabase/seed.sql` (esto carga automáticamente las 4 Escuelas, todos los módulos de la Escuela Apostólica, Escuela Profética, Fundamentos y Protocolos de Alineación, además de las iglesias FENAV iniciales).
4. Abre y ejecuta el contenido completo de `supabase/migrations/003_efma_fase3.sql` (Exámenes interactivos por módulo, emisión automática de certificados QR y analíticas de impacto LATAM).

## 4. Configurar URL de redirección (Correos de confirmación)
En el panel de Supabase ve a **Authentication → URL Configuration**:
1. En **Site URL**, cambia `http://localhost:3000` por tu dominio real (ej. `https://tu-dominio.com/efma`).
2. En **Redirect URLs**, agrega:
   - `https://tu-dominio.com/efma/**`
3. Haz clic en **Save**.

## 5. Activar tu primer usuario Administrador
1. Regístrate en `/efma/registro` con tu correo real.
2. En el **SQL Editor** de Supabase ejecuta:

```sql
update public.profiles
set role = 'admin'
where email = 'tu-correo@ejemplo.com';
```

¡Listo! Al recargar `/efma`, verás habilitado el **Panel Mentor / Admin** para aprobar postulaciones, editar cursos, cargar links de video (YouTube/Vimeo/Bunny) y subir guías PDF.
