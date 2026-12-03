NEXORA Academic — Tu futuro comienza aquí
Adaptación individual: Antonia Itzel Custodio Hernández.
Base reutilizada: SE-OAAH. Catálogo y oferta simulados, no inscripción oficial.

WEB: descomprimir, abrir carpeta en VS Code, ejecutar python server.py y abrir http://localhost:8766. Crear cuenta de estudiante. SQLite se crea automáticamente. Python 3.9+; no requiere pip.
ANDROID: npm install, npm run android, npm run build:android (requiere SDK Android y Java compatibles). Configurar Servidor API con la dirección accesible del servidor. No se incluye APK compilado. Para red local, PowerShell: $env:TASK_HOST='0.0.0.0'; python server.py. No exponer a Internet sin HTTPS y controles de seguridad. Los roles de administración son de demostración y permiten autorregistro, no aptos para producción.

Módulos: historial, reglas, horarios automáticos, editor con arrastre y validaciones, catálogo, calendario en lista, metas, calificaciones, simulación orientativa, asistente basado en reglas, perfil, tema y movimiento. Los datos se guardan por cuenta mediante API; requiere conexión. PDF mediante Imprimir > Guardar como PDF. Recordatorios visibles en panel, no notificaciones push. No hay IA generativa ni administración completa de usuarios.
Validación: sintaxis JavaScript y Python; prueba de navegador bloqueada por política del entorno. No se certifica funcionamiento integral ni APK.

Versión 2: historial por materias aprobadas, calificaciones opcionales en su módulo, asistente local ampliado sin historial persistente. Para acceso por Wi-Fi desde Windows: $env:TASK_HOST="0.0.0.0"; python server.py. En el teléfono abrir http://IP-DE-LA-PC:8766 (misma red, permitir firewall privado). No se incluye alojamiento público.
