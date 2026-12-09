/* Free vs Premium Copilot Calculator: extra features shared by all five languages.
   Start fast (role presets + describe your team), Teams like yours (anonymous benchmarks),
   Agent cost leaderboard, Renewal countdown, Summary slide, Embed on your site.
   Works only through the page's own inputs and outputs, so the calculator's maths stays in one place. */
(() => {
const $ = id => document.getElementById(id);
if (!$('in') || !$('tasks')) return;
const L0 = (document.documentElement.lang || 'en').slice(0, 2);
const LG = ['en', 'fr', 'es', 'hi', 'zh'].includes(L0) ? L0 : 'en';
const LOC = { en: 'en-US', fr: 'fr-CA', es: 'es-MX', hi: 'hi-IN', zh: 'zh-CN' }[LG];

const T = {
en: {
  qs_t: 'Start fast', qs_s: 'Pick a role or describe your team, and the calculator fills in typical numbers. Adjust anything after.',
  roles: { finance: 'Finance', hr: 'HR', sales: 'Sales', it: 'IT', exec: 'Executive assistant', ops: 'Operations' },
  d_l: 'Or describe your team in your own words', d_ph: '12-person finance team, lots of month-end reports and vendor emails, $55 an hour', d_btn: 'Fill it in',
  d_ok: p => `Filled in: ${p}. Check the numbers below and adjust.`,
  d_none: 'I couldn\'t pick out any details. Try something like "8 people in sales, lots of meetings and email".',
  role_ok: r => `Filled in typical numbers for ${r}. They're starting points, so adjust them to your team.`,
  p_people: n => `${n} people`, p_rate: r => `${r} an hour`, p_role: r => `${r} tasks`, p: { meet: 'meetings', mail: 'email', rep: 'reports', chat: 'Teams chat', files: 'finding files', tr: 'translation' },
  b_t: 'Teams like yours', b_s: 'Anonymous numbers from other teams who used this calculator.',
  b_add: 'Add my numbers anonymously', b_added: 'Added. Thank you', b_lim: 'Already added today. Thank you',
  b_fine: 'Only numbers are stored: team size, minutes, percentages and price. No names, emails, company or IP address.',
  b_off: 'Benchmarks work on the live page at priceitkit.com/copilot.',
  b_few: (n, m) => `${n} team${n === 1 ? '' : 's'} so far. Results appear once ${m} teams have added their numbers. Add yours to help.`,
  bands: ['Teams of 1 to 9 people', 'Teams of 10 to 49 people', 'Teams of 50 to 249 people', 'Teams of 250+ people'],
  b_scope: (s, n) => `${s}: ${n} teams`, b_all: n => `All teams (${n}). Not enough teams your size yet.`,
  b_be: 'Median break-even', b_you: m => `You: ${m}`, b_mins: 'Median premium-only time saved', b_week: ' min a week', b_pays: 'Premium pays off', b_used: 'Median seats really used',
  b_better: p => `Your break-even is lower than ${p}% of these teams, so premium pays off faster for you.`,
  b_worse: p => `Your break-even is higher than ${p}% of these teams. Check your seat use and the time you count as saved.`,
  min: ' min',
  lb_t: 'Agent cost leaderboard', lb_s: x => `Every agent built on the channel, priced per item at your credit price of ${x}.`,
  lb_h: ['Job', 'Credits per item', 'Cost per item', 'Per 1,000 items', ''],
  lb_yours: 'Your agent (step 4)', lb_watch: 'Watch', lb_soon: d => `Out ${d}`, lb_cheap: 'Cheapest',
  lb_note: 'Measured on small test runs. Your costs depend on document length, model and settings.',
  r_t: 'Renewal countdown', r_s: 'On an annual Copilot subscription you can\'t drop seats mid-term. Lower the seat count before it renews, or within 7 calendar days after.',
  r_date: 'Renewal date', r_seats: 'Seats to drop', r_days: 'days to renewal', r_today: 'renews today',
  r_by: 'Review usage and lower the renewal seat count by', r_last: 'Last chance to reduce (7 days after renewal)', r_save: 'Saving over the next year',
  r_none: 'Enter your renewal date. It\'s in the Microsoft 365 admin center under Billing › Your products.',
  r_in: d => `Your 7-day window is open. You can still reduce seats until ${d}.`,
  r_soon: 'Under 30 days left. Run the usage report above now.', r_ok: 'Plenty of time. Add a reminder so you don\'t miss it.',
  r_ics: 'Add reminders to my calendar', r_use: n => `Use the ${n} unused seats from the report`,
  ics_1: 'Review Copilot seats before renewal', ics_2: 'Copilot renews today: 7 days left to reduce seats',
  ics_d: 'Run the Copilot usage report and lower the seat count. Calculator: https://priceitkit.com/copilot/',
  sl_btn: 'Summary slide', sl_t: 'Copilot: free vs premium, our numbers', sl_be: 'saved per active user each month covers the premium licence',
  sl_roi: 'Return on the licence', sl_net: 'Net value, first year', sl_pay: 'Payback', sl_mix: 'Recommended mix', sl_agent: 'Agent or licence',
  sl_vs: 'vs', sl_seats: 'premium seats', sl_ag: 'agent', sl_tasks: (f, n) => `${f} of our ${n} tasks already work in free Copilot Chat`,
  sl_foot: 'Estimate, not financial advice. Change the numbers:',
  e_t: 'Put this calculator on your site', e_s: 'Free to add to your blog, intranet or client pages. Copy the code and paste it into any page that accepts HTML.',
  e_copy: 'Copy embed code', e_copied: 'Copied', e_prev: 'Preview', e_code: 'Embed code',
},
fr: {
  qs_t: 'Démarrage rapide', qs_s: 'Choisissez un rôle ou décrivez votre équipe : le calculateur remplit des chiffres typiques. Ajustez ensuite.',
  roles: { finance: 'Finances', hr: 'RH', sales: 'Ventes', it: 'TI', exec: 'Adjointe de direction', ops: 'Opérations' },
  d_l: 'Ou décrivez votre équipe dans vos mots', d_ph: 'Équipe des finances de 12 personnes, beaucoup de rapports de fin de mois et de courriels fournisseurs, 55 $ de l\'heure', d_btn: 'Remplir',
  d_ok: p => `Rempli : ${p}. Vérifiez les chiffres ci-dessous et ajustez.`,
  d_none: 'Je n\'ai trouvé aucun détail. Essayez par exemple « 8 personnes aux ventes, beaucoup de réunions et de courriels ».',
  role_ok: r => `Chiffres typiques remplis pour ${r}. Ce sont des points de départ : ajustez-les à votre équipe.`,
  p_people: n => `${n} personnes`, p_rate: r => `${r} de l'heure`, p_role: r => `tâches ${r}`, p: { meet: 'réunions', mail: 'courriel', rep: 'rapports', chat: 'clavardage Teams', files: 'recherche de fichiers', tr: 'traduction' },
  b_t: 'Des équipes comme la vôtre', b_s: 'Chiffres anonymes d\'autres équipes qui ont utilisé ce calculateur.',
  b_add: 'Ajouter mes chiffres anonymement', b_added: 'Ajouté. Merci', b_lim: 'Déjà ajouté aujourd\'hui. Merci',
  b_fine: 'Seuls des chiffres sont conservés : taille de l\'équipe, minutes, pourcentages et prix. Aucun nom, courriel, entreprise ni adresse IP.',
  b_off: 'Les comparaisons fonctionnent sur la page en ligne, priceitkit.com/copilot.',
  b_few: (n, m) => `${n} équipe${n > 1 ? 's' : ''} jusqu'ici. Les résultats s'affichent dès que ${m} équipes ont ajouté leurs chiffres. Ajoutez les vôtres.`,
  bands: ['Équipes de 1 à 9 personnes', 'Équipes de 10 à 49 personnes', 'Équipes de 50 à 249 personnes', 'Équipes de 250 personnes et plus'],
  b_scope: (s, n) => `${s} : ${n} équipes`, b_all: n => `Toutes les équipes (${n}). Pas encore assez d'équipes de votre taille.`,
  b_be: 'Seuil de rentabilité médian', b_you: m => `Vous : ${m}`, b_mins: 'Temps gagné médian (premium seulement)', b_week: ' min par semaine', b_pays: 'Premium est rentable', b_used: 'Licences vraiment utilisées (médiane)',
  b_better: p => `Votre seuil est plus bas que celui de ${p} % de ces équipes : premium est rentable plus vite pour vous.`,
  b_worse: p => `Votre seuil est plus haut que celui de ${p} % de ces équipes. Vérifiez l'utilisation des licences et le temps compté.`,
  min: ' min',
  lb_t: 'Palmarès du coût des agents', lb_s: x => `Chaque agent construit sur la chaîne, au prix par élément selon votre prix de crédit de ${x}.`,
  lb_h: ['Tâche', 'Crédits par élément', 'Coût par élément', 'Par 1 000 éléments', ''],
  lb_yours: 'Votre agent (étape 4)', lb_watch: 'Voir', lb_soon: d => `Sortie le ${d}`, lb_cheap: 'Le moins cher',
  lb_note: 'Mesuré sur de petits essais. Vos coûts dépendent de la longueur des documents, du modèle et des réglages.',
  r_t: 'Compte à rebours du renouvellement', r_s: 'Avec un abonnement annuel à Copilot, on ne peut pas retirer de licences en cours de terme. Réduisez le nombre avant le renouvellement, ou dans les 7 jours civils qui suivent.',
  r_date: 'Date de renouvellement', r_seats: 'Licences à retirer', r_days: 'jours avant le renouvellement', r_today: 'renouvellement aujourd\'hui',
  r_by: 'Vérifiez l\'utilisation et réduisez le nombre de licences avant le', r_last: 'Dernière chance de réduire (7 jours après)', r_save: 'Économie sur la prochaine année',
  r_none: 'Entrez la date de renouvellement. Elle se trouve dans le Centre d\'administration Microsoft 365, sous Facturation › Vos produits.',
  r_in: d => `Votre fenêtre de 7 jours est ouverte. Vous pouvez encore réduire jusqu'au ${d}.`,
  r_soon: 'Moins de 30 jours. Lancez le rapport d\'utilisation ci-dessus maintenant.', r_ok: 'Vous avez le temps. Ajoutez un rappel pour ne pas l\'oublier.',
  r_ics: 'Ajouter des rappels à mon calendrier', r_use: n => `Utiliser les ${n} licences inutilisées du rapport`,
  ics_1: 'Revoir les licences Copilot avant le renouvellement', ics_2: 'Renouvellement de Copilot : 7 jours pour réduire les licences',
  ics_d: 'Lancez le rapport d\'utilisation de Copilot et réduisez le nombre de licences. Calculateur : https://priceitkit.com/copilot/fr',
  sl_btn: 'Diapo résumé', sl_t: 'Copilot gratuit ou premium : nos chiffres', sl_be: 'gagnées par utilisateur actif chaque mois paient la licence premium',
  sl_roi: 'Rendement de la licence', sl_net: 'Valeur nette, première année', sl_pay: 'Retour sur investissement', sl_mix: 'Combinaison recommandée', sl_agent: 'Agent ou licence',
  sl_vs: 'c.', sl_seats: 'licences premium', sl_ag: 'agent', sl_tasks: (f, n) => `${f} de nos ${n} tâches fonctionnent déjà dans Copilot Chat gratuit`,
  sl_foot: 'Estimation, pas un conseil financier. Modifiez les chiffres :',
  e_t: 'Ajoutez ce calculateur à votre site', e_s: 'Gratuit pour votre blogue, votre intranet ou les pages de vos clients. Copiez le code et collez-le dans toute page qui accepte le HTML.',
  e_copy: 'Copier le code', e_copied: 'Copié', e_prev: 'Aperçu', e_code: 'Code à intégrer',
},
es: {
  qs_t: 'Empieza rápido', qs_s: 'Elige un rol o describe a tu equipo y la calculadora llena cifras típicas. Ajusta lo que quieras después.',
  roles: { finance: 'Finanzas', hr: 'RR. HH.', sales: 'Ventas', it: 'TI', exec: 'Asistente ejecutivo', ops: 'Operaciones' },
  d_l: 'O describe a tu equipo con tus palabras', d_ph: 'Equipo de finanzas de 12 personas, muchos informes de cierre de mes y correos de proveedores, 55 $ por hora', d_btn: 'Llenar',
  d_ok: p => `Listo: ${p}. Revisa las cifras de abajo y ajústalas.`,
  d_none: 'No encontré ningún detalle. Prueba algo como «8 personas en ventas, muchas reuniones y correos».',
  role_ok: r => `Cifras típicas para ${r}. Son un punto de partida: ajústalas a tu equipo.`,
  p_people: n => `${n} personas`, p_rate: r => `${r} por hora`, p_role: r => `tareas de ${r}`, p: { meet: 'reuniones', mail: 'correo', rep: 'informes', chat: 'chat de Teams', files: 'buscar archivos', tr: 'traducción' },
  b_t: 'Equipos como el tuyo', b_s: 'Cifras anónimas de otros equipos que usaron esta calculadora.',
  b_add: 'Agregar mis cifras de forma anónima', b_added: 'Agregado. Gracias', b_lim: 'Ya lo agregaste hoy. Gracias',
  b_fine: 'Solo se guardan cifras: tamaño del equipo, minutos, porcentajes y precio. Ningún nombre, correo, empresa ni dirección IP.',
  b_off: 'Las comparaciones funcionan en la página publicada, priceitkit.com/copilot.',
  b_few: (n, m) => `${n} equipo${n === 1 ? '' : 's'} hasta ahora. Los resultados aparecen cuando ${m} equipos agreguen sus cifras. Agrega las tuyas.`,
  bands: ['Equipos de 1 a 9 personas', 'Equipos de 10 a 49 personas', 'Equipos de 50 a 249 personas', 'Equipos de 250 personas o más'],
  b_scope: (s, n) => `${s}: ${n} equipos`, b_all: n => `Todos los equipos (${n}). Aún no hay suficientes de tu tamaño.`,
  b_be: 'Punto de equilibrio medio', b_you: m => `Tú: ${m}`, b_mins: 'Tiempo ahorrado medio (solo premium)', b_week: ' min por semana', b_pays: 'Premium se paga solo', b_used: 'Licencias realmente usadas (mediana)',
  b_better: p => `Tu punto de equilibrio es más bajo que el del ${p} % de estos equipos: premium se paga antes en tu caso.`,
  b_worse: p => `Tu punto de equilibrio es más alto que el del ${p} % de estos equipos. Revisa el uso de licencias y el tiempo que cuentas.`,
  min: ' min',
  lb_t: 'Ranking de costo de agentes', lb_s: x => `Cada agente creado en el canal, con precio por elemento a tu precio de crédito de ${x}.`,
  lb_h: ['Tarea', 'Créditos por elemento', 'Costo por elemento', 'Por 1000 elementos', ''],
  lb_yours: 'Tu agente (paso 4)', lb_watch: 'Ver', lb_soon: d => `Sale el ${d}`, lb_cheap: 'El más barato',
  lb_note: 'Medido en pruebas pequeñas. Tus costos dependen del largo de los documentos, el modelo y la configuración.',
  r_t: 'Cuenta regresiva de renovación', r_s: 'Con una suscripción anual de Copilot no puedes quitar licencias a mitad del plazo. Reduce la cantidad antes de la renovación o dentro de los 7 días naturales siguientes.',
  r_date: 'Fecha de renovación', r_seats: 'Licencias a quitar', r_days: 'días para la renovación', r_today: 'se renueva hoy',
  r_by: 'Revisa el uso y reduce la cantidad de licencias antes del', r_last: 'Última oportunidad (7 días después de renovar)', r_save: 'Ahorro el próximo año',
  r_none: 'Ingresa tu fecha de renovación. Está en el Centro de administración de Microsoft 365, en Facturación › Tus productos.',
  r_in: d => `Tu ventana de 7 días está abierta. Aún puedes reducir licencias hasta el ${d}.`,
  r_soon: 'Quedan menos de 30 días. Ejecuta ahora el informe de uso de arriba.', r_ok: 'Hay tiempo. Agrega un recordatorio para no olvidarlo.',
  r_ics: 'Agregar recordatorios a mi calendario', r_use: n => `Usar las ${n} licencias sin uso del informe`,
  ics_1: 'Revisar licencias de Copilot antes de la renovación', ics_2: 'Copilot se renueva hoy: 7 días para reducir licencias',
  ics_d: 'Ejecuta el informe de uso de Copilot y reduce la cantidad de licencias. Calculadora: https://priceitkit.com/copilot/es',
  sl_btn: 'Diapositiva resumen', sl_t: 'Copilot gratis o premium: nuestras cifras', sl_be: 'ahorrados por usuario activo al mes pagan la licencia premium',
  sl_roi: 'Retorno de la licencia', sl_net: 'Valor neto, primer año', sl_pay: 'Recuperación', sl_mix: 'Combinación recomendada', sl_agent: 'Agente o licencia',
  sl_vs: 'vs.', sl_seats: 'licencias premium', sl_ag: 'agente', sl_tasks: (f, n) => `${f} de nuestras ${n} tareas ya funcionan en Copilot Chat gratis`,
  sl_foot: 'Estimación, no asesoría financiera. Cambia las cifras:',
  e_t: 'Pon esta calculadora en tu sitio', e_s: 'Gratis para tu blog, intranet o páginas de clientes. Copia el código y pégalo en cualquier página que acepte HTML.',
  e_copy: 'Copiar código', e_copied: 'Copiado', e_prev: 'Vista previa', e_code: 'Código para insertar',
},
hi: {
  qs_t: 'जल्दी शुरू करें', qs_s: 'कोई भूमिका चुनें या अपनी टीम के बारे में लिखें, कैलकुलेटर सामान्य आंकड़े भर देगा। बाद में कुछ भी बदल सकते हैं।',
  roles: { finance: 'वित्त', hr: 'मानव संसाधन', sales: 'बिक्री', it: 'आईटी', exec: 'कार्यकारी सहायक', ops: 'संचालन' },
  d_l: 'या अपनी टीम के बारे में अपने शब्दों में लिखें', d_ph: '12 लोगों की वित्त टीम, महीने के अंत की बहुत सी रिपोर्ट और वेंडर ईमेल, $55 प्रति घंटा', d_btn: 'भरें',
  d_ok: p => `भरा गया: ${p}। नीचे आंकड़े देखें और बदलें।`,
  d_none: 'कोई जानकारी नहीं मिली। कुछ ऐसा लिखें: "बिक्री में 8 लोग, बहुत सी मीटिंग और ईमेल"।',
  role_ok: r => `${r} के लिए सामान्य आंकड़े भरे गए। ये शुरुआती अनुमान हैं, अपनी टीम के हिसाब से बदलें।`,
  p_people: n => `${n} लोग`, p_rate: r => `${r} प्रति घंटा`, p_role: r => `${r} के काम`, p: { meet: 'मीटिंग', mail: 'ईमेल', rep: 'रिपोर्ट', chat: 'Teams चैट', files: 'फ़ाइलें खोजना', tr: 'अनुवाद' },
  b_t: 'आप जैसी टीमें', b_s: 'इस कैलकुलेटर का उपयोग करने वाली दूसरी टीमों के गुमनाम आंकड़े।',
  b_add: 'मेरे आंकड़े गुमनाम रूप से जोड़ें', b_added: 'जोड़ दिए गए। धन्यवाद', b_lim: 'आज पहले ही जोड़े जा चुके हैं। धन्यवाद',
  b_fine: 'केवल आंकड़े सहेजे जाते हैं: टीम का आकार, मिनट, प्रतिशत और कीमत। कोई नाम, ईमेल, कंपनी या आईपी पता नहीं।',
  b_off: 'तुलना लाइव पेज priceitkit.com/copilot पर काम करती है।',
  b_few: (n, m) => `अब तक ${n} टीमें। ${m} टीमों के आंकड़े जुड़ने पर नतीजे दिखेंगे। अपने आंकड़े जोड़कर मदद करें।`,
  bands: ['1 से 9 लोगों की टीमें', '10 से 49 लोगों की टीमें', '50 से 249 लोगों की टीमें', '250+ लोगों की टीमें'],
  b_scope: (s, n) => `${s}: ${n} टीमें`, b_all: n => `सभी टीमें (${n})। आपके आकार की टीमें अभी कम हैं।`,
  b_be: 'मध्य ब्रेक-ईवन', b_you: m => `आप: ${m}`, b_mins: 'मध्य बचा समय (सिर्फ़ प्रीमियम)', b_week: ' मिनट प्रति सप्ताह', b_pays: 'प्रीमियम फ़ायदेमंद', b_used: 'वास्तव में उपयोग हुई सीटें (मध्य)',
  b_better: p => `आपका ब्रेक-ईवन इन ${p}% टीमों से कम है, यानी आपके लिए प्रीमियम जल्दी फ़ायदेमंद है।`,
  b_worse: p => `आपका ब्रेक-ईवन इन ${p}% टीमों से ज़्यादा है। सीटों का उपयोग और गिना गया समय जांचें।`,
  min: ' मिनट',
  lb_t: 'एजेंट लागत लीडरबोर्ड', lb_s: x => `चैनल पर बना हर एजेंट, आपकी ${x} क्रेडिट कीमत पर प्रति आइटम लागत के साथ।`,
  lb_h: ['काम', 'प्रति आइटम क्रेडिट', 'प्रति आइटम लागत', 'प्रति 1,000 आइटम', ''],
  lb_yours: 'आपका एजेंट (चरण 4)', lb_watch: 'देखें', lb_soon: d => `${d} को आएगा`, lb_cheap: 'सबसे सस्ता',
  lb_note: 'छोटे टेस्ट रन पर मापा गया। आपकी लागत दस्तावेज़ की लंबाई, मॉडल और सेटिंग्स पर निर्भर करती है।',
  r_t: 'नवीनीकरण की उलटी गिनती', r_s: 'Copilot की वार्षिक सदस्यता में बीच में सीटें कम नहीं की जा सकतीं। नवीनीकरण से पहले या उसके बाद 7 दिनों के भीतर सीटें कम करें।',
  r_date: 'नवीनीकरण की तारीख़', r_seats: 'हटाने वाली सीटें', r_days: 'दिन नवीनीकरण तक', r_today: 'आज नवीनीकरण',
  r_by: 'इस तारीख़ तक उपयोग जांचें और सीटें कम करें', r_last: 'कम करने का आख़िरी मौका (नवीनीकरण के 7 दिन बाद)', r_save: 'अगले साल की बचत',
  r_none: 'नवीनीकरण की तारीख़ डालें। यह Microsoft 365 एडमिन सेंटर में बिलिंग › आपके उत्पाद में मिलेगी।',
  r_in: d => `आपकी 7 दिन की अवधि खुली है। ${d} तक सीटें कम कर सकते हैं।`,
  r_soon: '30 दिन से कम बचे हैं। ऊपर की उपयोग रिपोर्ट अभी चलाएं।', r_ok: 'काफ़ी समय है। रिमाइंडर जोड़ें ताकि भूलें नहीं।',
  r_ics: 'मेरे कैलेंडर में रिमाइंडर जोड़ें', r_use: n => `रिपोर्ट की ${n} अनुपयोगी सीटें लें`,
  ics_1: 'नवीनीकरण से पहले Copilot सीटें जांचें', ics_2: 'Copilot का नवीनीकरण आज: सीटें कम करने के 7 दिन बचे',
  ics_d: 'Copilot उपयोग रिपोर्ट चलाएं और सीटें कम करें। कैलकुलेटर: https://priceitkit.com/copilot/hi',
  sl_btn: 'सारांश स्लाइड', sl_t: 'Copilot मुफ़्त बनाम प्रीमियम: हमारे आंकड़े', sl_be: 'हर सक्रिय उपयोगकर्ता के हर महीने बचें तो प्रीमियम लाइसेंस की लागत निकल आती है',
  sl_roi: 'लाइसेंस पर रिटर्न', sl_net: 'शुद्ध मूल्य, पहला साल', sl_pay: 'लागत वसूली', sl_mix: 'सुझाया गया मिश्रण', sl_agent: 'एजेंट या लाइसेंस',
  sl_vs: 'बनाम', sl_seats: 'प्रीमियम सीटें', sl_ag: 'एजेंट', sl_tasks: (f, n) => `हमारे ${n} में से ${f} काम मुफ़्त Copilot Chat में पहले से होते हैं`,
  sl_foot: 'अनुमान, वित्तीय सलाह नहीं। आंकड़े बदलें:',
  e_t: 'यह कैलकुलेटर अपनी साइट पर लगाएं', e_s: 'अपने ब्लॉग, इंट्रानेट या क्लाइंट पेज पर मुफ़्त लगाएं। कोड कॉपी करें और HTML स्वीकार करने वाले किसी भी पेज में पेस्ट करें।',
  e_copy: 'एम्बेड कोड कॉपी करें', e_copied: 'कॉपी हो गया', e_prev: 'पूर्वावलोकन', e_code: 'एम्बेड कोड',
},
zh: {
  qs_t: '快速开始', qs_s: '选择一个岗位或描述你的团队，计算器会填入常见数字。之后可以随意调整。',
  roles: { finance: '财务', hr: '人力资源', sales: '销售', it: 'IT', exec: '行政助理', ops: '运营' },
  d_l: '或者用自己的话描述你的团队', d_ph: '12 人的财务团队，月底报告很多，还有大量供应商邮件，每小时 55 美元', d_btn: '自动填写',
  d_ok: p => `已填写：${p}。请检查下面的数字并调整。`,
  d_none: '没有识别出具体信息。可以试试：“销售部 8 人，会议和邮件很多”。',
  role_ok: r => `已按${r}填入常见数字。这只是起点，请按你的团队调整。`,
  p_people: n => `${n} 人`, p_rate: r => `每小时 ${r}`, p_role: r => `${r}任务`, p: { meet: '会议', mail: '邮件', rep: '报告', chat: 'Teams 聊天', files: '查找文件', tr: '翻译' },
  b_t: '和你类似的团队', b_s: '其他使用过这个计算器的团队的匿名数字。',
  b_add: '匿名添加我的数字', b_added: '已添加，谢谢', b_lim: '今天已经添加过，谢谢',
  b_fine: '只保存数字：团队人数、分钟、百分比和价格。不保存姓名、邮箱、公司或 IP 地址。',
  b_off: '对比功能在正式页面 priceitkit.com/copilot 上可用。',
  b_few: (n, m) => `目前有 ${n} 个团队。达到 ${m} 个团队后才会显示结果。欢迎添加你的数字。`,
  bands: ['1 到 9 人的团队', '10 到 49 人的团队', '50 到 249 人的团队', '250 人以上的团队'],
  b_scope: (s, n) => `${s}：${n} 个团队`, b_all: n => `所有团队（${n} 个）。和你规模相近的团队还不够多。`,
  b_be: '盈亏平衡中位数', b_you: m => `你：${m}`, b_mins: '节省时间中位数（仅高级版）', b_week: ' 分钟/周', b_pays: '高级版划算的比例', b_used: '实际使用的席位（中位数）',
  b_better: p => `你的盈亏平衡点低于 ${p}% 的这些团队，高级版对你回本更快。`,
  b_worse: p => `你的盈亏平衡点高于 ${p}% 的这些团队。请检查席位使用率和计入的节省时间。`,
  min: ' 分钟',
  lb_t: '智能体成本排行榜', lb_s: x => `频道里做过的每个智能体，按你的点数价格 ${x} 计算每项成本。`,
  lb_h: ['任务', '每项点数', '每项成本', '每 1,000 项', ''],
  lb_yours: '你的智能体（第 4 步）', lb_watch: '观看', lb_soon: d => `${d} 上线`, lb_cheap: '最便宜',
  lb_note: '基于小规模测试。实际成本取决于文档长度、模型和设置。',
  r_t: '续订倒计时', r_s: 'Copilot 年度订阅不能在期中减少席位。请在续订前减少数量，或在续订后 7 个自然日内减少。',
  r_date: '续订日期', r_seats: '要减少的席位', r_days: '天后续订', r_today: '今天续订',
  r_by: '在此日期前检查使用情况并减少续订席位', r_last: '最后减少机会（续订后 7 天）', r_save: '明年可节省',
  r_none: '请输入续订日期。可在 Microsoft 365 管理中心的“账单 › 你的产品”中找到。',
  r_in: d => `7 天窗口已打开，在 ${d} 前仍可减少席位。`,
  r_soon: '不到 30 天了。现在就运行上面的使用情况报告。', r_ok: '时间充足。添加提醒，以免错过。',
  r_ics: '在我的日历中添加提醒', r_use: n => `使用报告中的 ${n} 个未使用席位`,
  ics_1: '续订前检查 Copilot 席位', ics_2: 'Copilot 今天续订：还有 7 天可减少席位',
  ics_d: '运行 Copilot 使用情况报告并减少席位。计算器：https://priceitkit.com/copilot/zh',
  sl_btn: '摘要幻灯片', sl_t: 'Copilot 免费版与高级版：我们的数字', sl_be: '每位活跃用户每月节省这么多时间，就能抵消高级版许可证费用',
  sl_roi: '许可证回报', sl_net: '第一年净价值', sl_pay: '回本时间', sl_mix: '推荐组合', sl_agent: '智能体还是许可证',
  sl_vs: '对比', sl_seats: '高级版席位', sl_ag: '智能体', sl_tasks: (f, n) => `我们的 ${n} 项任务中，有 ${f} 项免费版 Copilot Chat 已能完成`,
  sl_foot: '仅为估算，不构成财务建议。修改数字：',
  e_t: '把这个计算器放到你的网站上', e_s: '可免费用于博客、内网或客户页面。复制代码，粘贴到任何支持 HTML 的页面。',
  e_copy: '复制嵌入代码', e_copied: '已复制', e_prev: '预览', e_code: '嵌入代码',
}}[LG];

const P = {
  en: { qs: r => `Filled in for ${r} · change`, qs2: 'Filled in · change', bf: n => `${n} team${n === 1 ? '' : 's'} so far`, b: (m, y) => `Median ${m} · you ${y}`, off: 'On the live site only', rn: 'Add your renewal date', r: n => `Renews in ${n} days`, r0: 'Renews today', e: 'Get the code' },
  fr: { qs: r => `Rempli pour ${r} · modifier`, qs2: 'Rempli · modifier', bf: n => `${n} équipe${n > 1 ? 's' : ''} jusqu'ici`, b: (m, y) => `Médiane ${m} · vous ${y}`, off: 'Sur le site en ligne seulement', rn: 'Ajoutez la date de renouvellement', r: n => `Renouvellement dans ${n} jours`, r0: 'Renouvellement aujourd\'hui', e: 'Obtenir le code' },
  es: { qs: r => `Listo para ${r} · cambiar`, qs2: 'Listo · cambiar', bf: n => `${n} equipo${n === 1 ? '' : 's'} hasta ahora`, b: (m, y) => `Mediana ${m} · tú ${y}`, off: 'Solo en el sitio publicado', rn: 'Agrega tu fecha de renovación', r: n => `Se renueva en ${n} días`, r0: 'Se renueva hoy', e: 'Obtener el código' },
  hi: { qs: r => `${r} के लिए भरा गया · बदलें`, qs2: 'भरा गया · बदलें', bf: n => `अब तक ${n} टीमें`, b: (m, y) => `मध्य ${m} · आप ${y}`, off: 'केवल लाइव साइट पर', rn: 'नवीनीकरण की तारीख़ जोड़ें', r: n => `${n} दिन में नवीनीकरण`, r0: 'आज नवीनीकरण', e: 'कोड पाएं' },
  zh: { qs: r => `已按${r}填写 · 修改`, qs2: '已填写 · 修改', bf: n => `目前 ${n} 个团队`, b: (m, y) => `中位数 ${m} · 你 ${y}`, off: '仅在正式网站可用', rn: '添加续订日期', r: n => `${n} 天后续订`, r0: '今天续订', e: '获取代码' },
}[LG];
/* Fold a section to one line. Auto open/close only until the visitor opens or closes it themselves. */
function fold(host, id, titleHTML, open) {
  const d = document.createElement('details'); d.className = 'cx-fold'; d.open = !!open;
  const sm = document.createElement('summary'); sm.innerHTML = titleHTML + `<span class="cx-peek" id="${id}-peek"></span>`;
  d.appendChild(sm); while (host.firstChild) d.appendChild(host.firstChild); host.appendChild(d);
  sm.addEventListener('click', () => { d.dataset.user = '1' });
  return { d, peek: t => { $(id + '-peek').textContent = t }, auto: o => { if (!d.dataset.user) d.open = o } };
}
const store = { get: k => { try { return localStorage.getItem('cx-' + k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem('cx-' + k, v) } catch (e) {} } };
const esc = x => String(x).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const cur = () => { const b = document.querySelector('.top .seg [aria-pressed=true]'); return b ? b.id.slice(4) : 'USD' };
const PRICE1 = { USD: 30, CAD: 40.70, GBP: 23.10, EUR: 26.00, INR: 2495 };
const money = (n, d = 0) => LOC === 'en-US' && (cur() === 'USD' || cur() === 'CAD')
  ? (n < 0 ? '−' : '') + (cur() === 'CAD' ? 'CA$' : 'US$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })
  : new Intl.NumberFormat(LOC, { style: 'currency', currency: cur(), minimumFractionDigits: d, maximumFractionDigits: d }).format(n);
const nf = (n, d = 0) => Number(n).toLocaleString(LOC, { maximumFractionDigits: d });
const dfmt = d => d.toLocaleDateString(LOC, { year: 'numeric', month: 'long', day: 'numeric' });
const fire = (el, t) => el.dispatchEvent(new Event(t, { bubbles: true }));
const setv = (id, v) => { const e = $(id); if (e && v != null) { e.value = v; fire(e, 'input') } };
let framed = false; try { framed = window.self !== window.top } catch (e) { framed = true }
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e };

/* The page's own numbers, read from its inputs (same formulas as the calculator). */
function model() {
  const v = id => +($(id) || {}).value || 0;
  const ppl = Math.max(1, v('ppl')), rate = Math.max(1, v('rate'));
  const price = ($('lic').value === 'custom' ? Math.max(0, v('custom')) : +$('lic').value) * ($('monthly').checked ? 1.05 : 1);
  const used = v('used') / 100, agents = Math.max(0, v('agents')), weeks = Math.min(52, Math.max(30, v('weeks') || 52));
  const mins = v('m') + v('e') + v('r'), ad = v('adopt') / 100;
  const cost = ppl * price + agents, users = ppl * used;
  const be = users > 0 ? cost / users / rate * 60 : 0;
  const val = mins / 60 * (weeks / 12) * users * rate * ad;
  const tasks = [...document.querySelectorAll('#tasks .task')].map(t => ({ on: t.querySelector('input').checked, prem: !!t.querySelector('.tag.prem') }));
  const on = tasks.filter(t => t.on);
  return { ppl, rate, price, used, mins, ad, cost, be, val, roi: cost > 0 ? val / cost : 0, free: on.filter(t => !t.prem).length, prem: on.filter(t => t.prem).length };
}

/* After the page recalculates (any input, change or click), refresh the extra cards. */
const hooks = [];
let pend = 0;
const refresh = () => { clearTimeout(pend); pend = setTimeout(() => hooks.forEach(f => { try { f() } catch (e) { console.warn(e) } }), 30) };
['input', 'change', 'click'].forEach(t => document.addEventListener(t, refresh));

/* ── 1. Start fast: role presets and "describe your team" ───────────────────────── */
// Tasks: 0 write, 1 rewrite, 2 translate, 3 notes→update, 4 summarise upload, 5 thread, 6 draft replies, 7 coaching,
// 8 Teams chat, 9 meeting recap, 10 unresolved, 11 to-do list, 12 meeting prep, 13 find file, 14 ask files by name
const ROLES = {
  finance: { t: [3, 4, 5, 6, 9, 13, 14], m: 15, e: 25, r: 40, rate: 55 },
  hr: { t: [0, 1, 2, 5, 6, 7, 9, 11], m: 20, e: 30, r: 15, rate: 45 },
  sales: { t: [0, 1, 5, 6, 7, 9, 11, 12], m: 40, e: 40, r: 10, rate: 60 },
  it: { t: [3, 4, 8, 9, 13, 14], m: 20, e: 15, r: 25, rate: 60 },
  exec: { t: [0, 1, 5, 6, 8, 9, 11, 12, 13], m: 45, e: 45, r: 15, rate: 40 },
  ops: { t: [3, 5, 8, 9, 11, 13], m: 25, e: 20, r: 30, rate: 40 },
};
let ROLE = store.get('role') || '';
const rateFor = usd => { const f = (PRICE1[cur()] || 30) / 30, r = usd * f, step = r > 1000 ? 50 : 5; return cur() === 'USD' ? usd : Math.round(r / step) * step };
function applyTasks(set) {
  const boxes = [...document.querySelectorAll('#tasks input[type=checkbox]')];
  boxes.forEach((b, i) => { b.checked = set.has(i) });
  if (boxes.length) fire(boxes[0], 'change');
}
function applyRole(key, extra) {
  const r = ROLES[key], x = extra || {};
  const set = new Set([...(r ? r.t : []), ...(x.tasks || [])]);
  if (set.size) applyTasks(set);
  if (x.cur && cur() !== x.cur && $('cur-' + x.cur)) $('cur-' + x.cur).click();
  ['m', 'e', 'r'].forEach(k => { const v = Math.max(r ? r[k] : 0, x[k] || 0); if (v) setv(k, v) });
  if (x.ppl) setv('ppl', x.ppl);
  if (x.rate) setv('rate', x.rate); else if (r) setv('rate', rateFor(r.rate));
  if (key) { ROLE = key; store.set('role', key) }
  document.querySelectorAll('.cx-roles button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.role === key)));
}
const KW = {
  finance: /financ|account|bookkeep|payabl|receivabl|comptab|contab|वित्त|लेखा|财务|会计/,
  hr: /\bhr\b|human resource|people team|recruit|\brh\b|ressources humaines|recursos humanos|\brrhh\b|मानव संसाधन|एचआर|人力|人事|招聘/,
  sales: /sales|account manag|business develop|vente|ventas|comercial|बिक्री|सेल्स|销售/,
  it: /\bit\b|\bti\b|help ?desk|service desk|tech support|informatique|soporte|आईटी|信息技术|技术支持/,
  exec: /executive|assistant|\bea\b|\bpa\b|adjoint|asistente|secr[eé]tar|सहायक|助理|秘书|行政/,
  ops: /operation|\bops\b|admin|logistic|opération|operacion|संचालन|运营|运维/,
};
const ACT = {
  meet: [/meeting|réunion|reunion|reunión|मीटिंग|बैठक|会议|开会/, [9, 10, 11, 12], 'm', 45],
  mail: [/e-?mail|inbox|courriel|correo|ईमेल|मेल|邮件|邮箱/, [5, 6, 7], 'e', 40],
  rep: [/report|month-?end|close|rapport|informe|cierre|रिपोर्ट|报告|月底|月末/, [3, 4], 'r', 40],
  chat: [/\bchat|teams|clavard|चैट|聊天/, [8], null, 0],
  files: [/file|document|sharepoint|fichier|archivo|फ़ाइल|फाइल|दस्तावेज़|文件|文档/, [13, 14], null, 0],
  tr: [/translat|tradu|अनुवाद|翻译/, [2], null, 0],
};
function parse(text) {
  const s = ' ' + text.toLowerCase().replace(/[，。、]/g, ' ') + ' ';
  const x = { tasks: [] }, said = [];
  let role = '';
  for (const k in KW) if (KW[k].test(s)) { role = k; break }
  const pm = s.match(/(\d[\d,.\s]*)\s*(?:-|\s)?\s*(?:person|people|staff|employees|users|seats|member|personne|employé|persona|emplead|usuario|लोग|व्यक्ति|कर्मचारी|人|名|位)/)
    || s.match(/(?:team of|équipe de|equipo de|groupe de|grupo de)\s*(\d[\d,]*)/);
  if (pm) { const n = parseInt(pm[1].replace(/[,.\s]/g, ''), 10); if (n > 0 && n < 500000) { x.ppl = n; said.push(T.p_people(nf(n))) } }
  const rm = s.match(/(?:[$€£¥₹]|rs\.?)\s*(\d[\d,]*(?:\.\d+)?)\s*(?:\/|per|an?|de l'|par|por|प्रति|每)?\s*(?:h\b|hr|hour|heure|hora|घंटा|小时)/)
    || s.match(/(\d+(?:[.,]\d+)?)\s*(?:\$|cad|usd|dollars?|美元|डॉलर)?\s*(?:\/\s*h\b|\/\s*hr|per hour|an hour|de l'heure|par heure|por hora|la hora|प्रति घंटा|每小时|一小时)/)
    || s.match(/(?:每小时|प्रति घंटा)\s*[$¥₹]?\s*(\d+(?:[.,]\d+)?)/);
  if (/\bcad\b|ca\$|canad|加元|कैनेडियन/.test(s)) x.cur = 'CAD';
  else if (/£|\bgbp\b|pound|livre|libra|पाउंड|英镑/.test(s)) x.cur = 'GBP';
  else if (/€|\beur\b|euro|यूरो|欧元/.test(s)) x.cur = 'EUR';
  else if (/₹|\binr\b|\brs\.?\s*\d|rupee|roupie|rupia|रुपये|रुपए|卢比/.test(s)) x.cur = 'INR';
  if (rm) { const r = Math.round(parseFloat(/,\d{3}/.test(rm[1]) ? rm[1].replace(/,/g, '') : rm[1].replace(',', '.'))); if (r > 0 && r < 100000) { x.rate = r } }
  for (const k in ACT) { const [re, t, slot, v] = ACT[k]; if (re.test(s)) { x.tasks.push(...t); if (slot) x[slot] = v; said.push(T.p[k]) } }
  if (/month-?end|fin de mois|cierre de mes|महीने के अंत|月底|月末/.test(s)) { x.r = 50; x.tasks.push(14) }
  if (/(lots|a lot|many|tons|heavy|beaucoup|muchas|muchos|बहुत|很多|大量).{0,20}(meeting|réunion|reunion|मीटिंग|会议)/.test(s)) x.m = 60;
  if (role) said.unshift(T.p_role(T.roles[role]));
  if (x.rate) said.push(T.p_rate(({ CAD: 'CA$', GBP: '£', EUR: '€', INR: '₹' }[x.cur || cur()] || '$') + nf(x.rate)));
  return { role, x, said };
}

const qs = el('section', 'card cx-qs');
qs.innerHTML = `<h2 id="cx-qs-t">${esc(T.qs_t)}</h2><p class="sub">${esc(T.qs_s)}</p>
<div class="cx-roles" role="group" aria-labelledby="cx-qs-t">${Object.keys(ROLES).map(k => `<button type="button" data-role="${k}" aria-pressed="${k === ROLE}">${esc(T.roles[k])}</button>`).join('')}</div>
<label for="cx-text" class="cx-dl">${esc(T.d_l)}</label>
<div class="cx-drow"><textarea id="cx-text" rows="2" placeholder="${esc(T.d_ph)}"></textarea><button type="button" class="p" id="cx-fill">${esc(T.d_btn)}</button></div>
<p class="cx-msg" id="cx-msg" aria-live="polite" hidden></p>`;
const s1 = document.querySelector('#tab-buy .s1card');
s1.parentNode.insertBefore(qs, s1);
const qsT = qs.querySelector('h2'); qsT.remove();
const qsF = fold(qs, 'cx-qs', qsT.outerHTML, !ROLE);
if (ROLE) qsF.peek(P.qs(T.roles[ROLE]));
const qsDone = r => { qsF.peek(r ? P.qs(T.roles[r]) : P.qs2); setTimeout(() => { qsF.d.open = false; qsF.d.dataset.user = '' }, 1600) };
const say = (t, bad) => { const m = $('cx-msg'); m.hidden = false; m.textContent = t; m.classList.toggle('bad', !!bad) };
qs.querySelector('.cx-roles').addEventListener('click', ev => {
  const b = ev.target.closest('[data-role]'); if (!b) return;
  applyRole(b.dataset.role); say(T.role_ok(T.roles[b.dataset.role])); qsDone(b.dataset.role);
});
const doFill = () => {
  const t = $('cx-text').value.trim(); if (!t) { $('cx-text').focus(); return }
  const { role, x, said } = parse(t);
  if (!role && !said.length) { say(T.d_none, true); return }
  applyRole(role, x); say(T.d_ok(said.join(', '))); qsDone(role);
};
$('cx-fill').addEventListener('click', doFill);
$('cx-text').addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); doFill() } });

/* ── 2. Teams like yours: anonymous benchmarks (bench.php on the blog) ──────────── */
const bench = el('section', 'card cx-bench');
bench.setAttribute('aria-live', 'polite');
bench.innerHTML = `<h2 id="cx-b-t">${esc(T.b_t)}</h2><p class="sub">${esc(T.b_s)}</p><div id="cx-b-body" class="cx-b-body"></div>
<input type="text" id="cx-hp" tabindex="-1" autocomplete="off" aria-hidden="true" class="cx-hp">
<div class="btns cx-b-btns"><button type="button" class="p" id="cx-b-add">${esc(T.b_add)}</button></div><p class="cx-fine">${esc(T.b_fine)}</p>`;
const adCard = document.querySelector('#tab-buy .card.ad');
adCard.parentNode.insertBefore(bench, adCard.nextSibling);
const bT = bench.querySelector('h2'); bT.remove();
const bF = fold(bench, 'cx-b', bT.outerHTML, false);
let bOff = false, bSeq = 0, bTimer = 0;
const today = new Date().toISOString().slice(0, 10);
if (store.get('bench-day') === today) { $('cx-b-add').disabled = true; $('cx-b-add').textContent = T.b_added }
function tile(label, big, small) { return `<div class="cx-tile"><div class="l">${esc(label)}</div><div class="v">${esc(big)}</div>${small ? `<div class="s">${esc(small)}</div>` : ''}</div>` }
function benchShow(d, me) {
  const b = $('cx-b-body');
  if (!d.enough) { b.innerHTML = `<p class="cx-empty">${esc(T.b_few(d.total || 0, d.min || 5))}</p>`; bF.peek(P.bf(nf(d.total || 0))); bF.auto(false); return }
  bF.peek(P.b(nf(d.be, 1) + T.min, nf(me.be, me.be < 10 ? 1 : 0) + T.min)); bF.auto(true);
  const scope = d.scope === 'band' ? T.b_scope(T.bands[d.band], nf(d.n)) : T.b_all(nf(d.n));
  b.innerHTML = `<p class="cx-scope">${esc(scope)}</p><div class="cx-tiles">
  ${tile(T.b_be, nf(d.be, 1) + T.min, T.b_you(nf(me.be, me.be < 10 ? 1 : 0) + T.min))}
  ${tile(T.b_mins, nf(d.mins) + T.b_week, T.b_you(nf(me.mins) + T.b_week))}
  ${tile(T.b_pays, nf(d.pays) + '%', '')}
  ${tile(T.b_used, nf(d.used) + '%', T.b_you(nf(me.used * 100) + '%'))}</div>
  ${d.better != null ? `<div class="verdict${d.better >= 50 ? '' : ' bad'}">${esc(d.better >= 50 ? T.b_better(d.better) : T.b_worse(100 - d.better))}</div>` : ''}`;
}
function benchLoad() {
  if (bOff) return;
  const me = model(), seq = ++bSeq;
  fetch(`https://blog.dodhia.co/copilot-calculator/bench.php?ppl=${Math.round(me.ppl)}&be=${me.be.toFixed(1)}`, { cache: 'no-store' })
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(d => { if (seq === bSeq) benchShow(d, me) })
    .catch(() => { bOff = true; $('cx-b-body').innerHTML = `<p class="cx-empty">${esc(T.b_off)}</p>`; $('cx-b-add').hidden = true; bF.peek(P.off) });
}
hooks.push(() => { clearTimeout(bTimer); bTimer = setTimeout(benchLoad, 900) });
$('cx-b-add').addEventListener('click', () => {
  const m = model(), btn = $('cx-b-add'); btn.disabled = true;
  fetch('https://blog.dodhia.co/copilot-calculator/bench.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({
    ppl: Math.round(m.ppl), be: +m.be.toFixed(1), mins: m.mins, adopt: Math.round(m.ad * 100), used: Math.round(m.used * 100),
    roi: +m.roi.toFixed(2), price: +m.price.toFixed(2), cur: cur(), free: m.free, prem: m.prem, role: ROLE, lang: LG, hp: $('cx-hp').value }) })
    .then(r => r.json()).then(d => {
      if (!d.ok) throw 0;
      btn.textContent = d.limited ? T.b_lim : T.b_added; store.set('bench-day', today); benchLoad();
    }).catch(() => { btn.disabled = false });
});

/* ── 3. Agent cost leaderboard ──────────────────────────────────────────────────── */
// [job option index, credits per item, episode, video id, release date]
const EPS = [[1, 6.6, 1, 'jZvSzJFJQwU', '2026-11-17'], [3, 14.4, 2, 'I_pWBrVSlyg', '2026-12-01'], [0, 4.7, 3, 'H9T0nsi9Dak', '2026-12-08'], [2, 9, 4, 'LmJZHd_nc-Q', '2026-12-22']];
const lb = el('section', 'card cx-lb');
lb.innerHTML = `<h2 id="cx-lb-t">${esc(T.lb_t)}</h2><p class="sub" id="cx-lb-s"></p><div class="cx-tablewrap"><table class="cx-table"><thead><tr>${T.lb_h.map((h, i) => `<th${i && i < 4 ? ' class="num"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody id="cx-lb-b"></tbody></table></div><p class="cx-fine">${esc(T.lb_note)}</p>`;
const ag = document.querySelector('#tab-agents .ag');
ag.parentNode.insertBefore(lb, ag.nextSibling);
const day = (() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0') })();
function lbDraw() {
  const cpc = Math.max(0, +$('cpc').value || 0), opts = [...$('job').options];
  $('cx-lb-s').textContent = T.lb_s(money(cpc, cpc < 0.1 ? 4 : 2));
  const rows = EPS.map(([oi, cr, ep, vid, date]) => ({ name: (opts[oi] ? opts[oi].text : '').replace(/\s*[（(].*$/, ''), cr, ep, vid, date }));
  const mine = +String(($('bper') || {}).textContent || '0').replace(/[^\d.,]/g, '').replace(',', '.') || 0;
  if (mine > 0 && builtOwn) rows.push({ name: T.lb_yours, cr: mine, mine: true });
  rows.sort((a, b) => a.cr - b.cr);
  $('cx-lb-b').innerHTML = rows.map((r, i) => `<tr${r.mine ? ' class="mine"' : ''}><td><span class="cx-rank">${i + 1}</span> ${esc(r.name)}${r.ep ? ` <span class="cx-ep">Ep ${r.ep}</span>` : ''}${i === 0 ? ` <span class="pill f">${esc(T.lb_cheap)}</span>` : ''}</td>
  <td class="num" data-l="${esc(T.lb_h[1])}">${nf(r.cr, 1)}</td><td class="num" data-l="${esc(T.lb_h[2])}">${money(r.cr * cpc, r.cr * cpc < 1 ? 3 : 2)}</td><td class="num" data-l="${esc(T.lb_h[3])}"><b>${money(r.cr * cpc * 1000)}</b></td>
  <td class="go">${r.vid ? (r.date <= day ? `<a class="watch" href="https://youtu.be/${r.vid}" target="_blank" rel="noopener">${esc(T.lb_watch)}</a>` : `<span class="cx-soon">${esc(T.lb_soon(dfmt(new Date(r.date + 'T12:00'))))}</span>`) : ''}</td></tr>`).join('');
}
let builtOwn = store.get('built') === '1';
['bsteps', 'bvol', 'buse'].forEach(id => $(id) && $(id).addEventListener(id === 'buse' ? 'click' : 'input', () => { builtOwn = true; store.set('built', '1') }));
hooks.push(lbDraw);

/* ── 4. Renewal countdown ───────────────────────────────────────────────────────── */
const rn = el('section', 'card cx-renew');
rn.setAttribute('aria-live', 'polite');
rn.innerHTML = `<h2 id="cx-r-t">${esc(T.r_t)}</h2><p class="sub">${esc(T.r_s)}</p>
<div class="cols"><div class="f"><label for="cx-rd">${esc(T.r_date)}</label><input type="date" id="cx-rd"></div><div class="f"><label for="cx-rs">${esc(T.r_seats)}</label><input type="number" id="cx-rs" min="0" step="1" value="0" inputmode="numeric"></div></div>
<div id="cx-r-out"></div><div class="btns"><button type="button" class="p" id="cx-ics" hidden>${esc(T.r_ics)}</button><button type="button" id="cx-r-use" hidden></button></div>`;
const realTab = $('tab-real');
realTab.appendChild(rn);
const rT = rn.querySelector('h2'); rT.remove();
const rF = fold(rn, 'cx-r', rT.outerHTML, false);
$('cx-rd').value = store.get('renew') || '';
$('cx-rs').value = store.get('renew-seats') || '0';
const D0 = s => { const p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]) };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x };
function rnDraw() {
  const out = $('cx-r-out'), v = $('cx-rd').value;
  store.set('renew', v); store.set('renew-seats', $('cx-rs').value);
  const un = $('aun') && !$('aout').hidden ? parseInt(String($('aun').textContent).replace(/\D/g, ''), 10) : NaN;
  const ub = $('cx-r-use'); ub.hidden = !(un > 0) || +$('cx-rs').value === un; if (un > 0) { ub.textContent = T.r_use(nf(un)); ub.dataset.n = un }
  if (!v) { out.innerHTML = `<p class="cx-empty">${esc(T.r_none)}</p>`; $('cx-ics').hidden = true; rF.peek(P.rn); rF.auto(un > 0); return }
  const now = new Date(); now.setHours(0, 0, 0, 0);
  let rd = D0(v);
  while (addDays(rd, 7) < now) rd = new Date(rd.getFullYear() + 1, rd.getMonth(), rd.getDate());
  const days = Math.round((rd - now) / 864e5), by = addDays(rd, -1), last = addDays(rd, 7), seats = Math.max(0, +$('cx-rs').value || 0);
  const m = model(), save = seats * m.price * 12;
  const msg = days <= 0 ? T.r_in(dfmt(last)) : days < 30 ? T.r_soon : T.r_ok;
  out.innerHTML = `<div class="cx-count"><div class="cx-cnum${days < 30 ? ' hot' : ''}">${days > 0 ? nf(days) : '0'}</div><div class="cx-clab">${esc(days > 0 ? T.r_days : T.r_today)}</div></div>
  <dl class="kv"><dt>${esc(T.r_by)}</dt><dd>${esc(dfmt(days > 0 ? by : rd))}</dd><dt>${esc(T.r_last)}</dt><dd>${esc(dfmt(last))}</dd>${seats ? `<dt>${esc(T.r_save)}</dt><dd>${money(save)}</dd>` : ''}</dl>
  <div class="verdict${days < 30 ? ' bad' : ''}">${esc(msg)}</div>`;
  $('cx-ics').hidden = false; $('cx-ics').dataset.d = rd.toISOString();
  rF.peek(days > 0 ? P.r(nf(days)) : P.r0); rF.auto(true);
}
hooks.push(rnDraw);
$('cx-r-use').addEventListener('click', () => { $('cx-rs').value = $('cx-r-use').dataset.n; rnDraw() });
$('cx-ics').addEventListener('click', () => {
  const rd = new Date($('cx-ics').dataset.d), f = d => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  const now = new Date(), stamp = now.toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const ie = t => String(t).replace(/[\\;,]/g, m => '\\' + m);
  const ev = (d, title, n) => ['BEGIN:VEVENT', `UID:copilot-renewal-${f(rd)}-${n}@priceitkit.com`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${f(d)}`, `DTEND;VALUE=DATE:${f(addDays(d, 1))}`,
    `SUMMARY:${ie(title)}`, `DESCRIPTION:${ie(T.ics_d)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${ie(title)}`, 'TRIGGER:-PT15H', 'END:VALARM', 'END:VEVENT'];
  const first = addDays(rd, -30) > now ? addDays(rd, -30) : now;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Build It Break It Price It//Copilot Calculator//EN', 'CALSCALE:GREGORIAN',
    ...ev(first, T.ics_1, 1), ...ev(rd, T.ics_2, 2), 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'copilot-renewal.ics';
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1000);
});

/* ── 5. Summary slide (16:9 PNG for a leadership deck) ──────────────────────────── */
const slideBtn = el('button', '', esc(T.sl_btn)); slideBtn.type = 'button'; slideBtn.id = 'cx-slide';
const topBtns = document.querySelector('.top .btns');
topBtns.insertBefore(slideBtn, $('copy'));
function wrap(ctx, text, x, y, maxW, lh, maxLines) {
  const cjk = /[\u3000-\u9fff]/.test(text), words = cjk ? [...text] : text.split(' '), sep = cjk ? '' : ' ';
  const lines = []; let line = '';
  for (const w of words) {
    const t = line ? line + sep + w : w;
    if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w } else line = t;
  }
  if (line) lines.push(line);
  const keep = lines.slice(0, maxLines);
  if (lines.length > maxLines) { let l = keep[maxLines - 1]; while (l && ctx.measureText(l + '…').width > maxW) l = l.slice(0, -1); keep[maxLines - 1] = l + '…' }
  keep.forEach((l, i) => ctx.fillText(l, x, y + i * lh));
  return y + keep.length * lh;
}
async function slide() {
  try { await Promise.all(['900 120px Inter', '700 40px Inter', '600 30px Inter'].map(f => document.fonts.load(f))) } catch (e) {}
  const W = 1920, H = 1080, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'), F = (w, s) => `${w} ${s}px Inter, "Noto Sans Devanagari", "Noto Sans SC", system-ui, sans-serif`;
  const OR = '#FF7A1A', GR = '#3DDC84', INK = '#111318', MUT = '#5b6170';
  x.fillStyle = '#f6f6f3'; x.fillRect(0, 0, W, H);
  x.fillStyle = OR; x.fillRect(0, 0, W, 14); x.fillStyle = GR; x.fillRect(0, H - 14, W, 14);
  x.font = F(900, 26); x.textBaseline = 'alphabetic';
  let sx = 96; [['BUILD IT. ', INK], ['BREAK IT. ', OR], ['PRICE IT.', '#1f9d5b']].forEach(([t, col]) => { x.fillStyle = col; x.fillText(t, sx, 100); sx += x.measureText(t).width });
  x.fillStyle = INK; x.font = F(900, 66); wrap(x, T.sl_t, 96, 190, 1700, 76, 2);
  const m = model(), tk = document.querySelector('#tbig').textContent;
  // left panel: break-even
  const card = (cx, cy, w, h) => { x.fillStyle = '#ffffff'; x.strokeStyle = '#dfe1e6'; x.lineWidth = 2; x.beginPath(); x.roundRect(cx, cy, w, h, 28); x.fill(); x.stroke() };
  card(96, 270, 860, 520);
  x.fillStyle = OR; x.font = F(900, 200); x.fillText($('be').textContent.trim(), 140, 500);
  x.fillStyle = INK; x.font = F(700, 36); let y = wrap(x, T.sl_be, 144, 570, 770, 46, 3);
  const vd = $('vd').textContent.trim();
  x.fillStyle = vd && $('vd').classList.contains('bad') ? '#c2410c' : '#1f7a4a'; x.font = F(700, 30); wrap(x, vd, 144, Math.max(y + 16, 690), 770, 40, 2);
  // right: three stats
  const stats = [[T.sl_roi, $('k4').textContent], [T.sl_net, $('k5').textContent], [T.sl_pay, $('k6').textContent]];
  stats.forEach(([l, v], i) => { const cy = 270 + i * 180; card(1000, cy, 824, 160); x.fillStyle = MUT; x.font = F(600, 30); x.fillText(l, 1040, cy + 56); x.fillStyle = INK; x.font = F(900, 64); x.fillText(String(v).trim(), 1040, cy + 130) });
  // bottom strip: mix, agent, tasks
  const strip = [];
  if ($('mres') && $('mres').textContent.trim()) strip.push([T.sl_mix, $('mres').textContent.trim(), ($('msave').textContent || '').trim()]);
  if ($('aCost') && +$('seats').value > 0) strip.push([T.sl_agent, `${$('aCost').textContent} ${T.sl_vs} ${$('lCost').textContent}`, `${T.sl_ag} ${T.sl_vs} ${$('seats').value} ${T.sl_seats} · ${(($('job').options[$('job').selectedIndex] || {}).text || '').replace(/\s*[（(].*$/, '')}`]);
  if (m.free + m.prem > 0) strip.push(['', T.sl_tasks(m.free, m.free + m.prem), '']);
  const sw = (1728 - (strip.length - 1) * 24) / Math.max(1, strip.length);
  strip.forEach(([l, v, s], i) => {
    const cx = 96 + i * (sw + 24); card(cx, 820, sw, 150);
    x.fillStyle = MUT; x.font = F(600, 24); if (l) x.fillText(l, cx + 32, 862);
    x.fillStyle = INK; x.font = F(800, 30); const yy = wrap(x, v, cx + 32, l ? 906 : 880, sw - 64, 36, s ? 1 : 2);
    if (s) { x.fillStyle = MUT; x.font = F(500, 22); wrap(x, s, cx + 32, yy + 2, sw - 64, 28, 1) }
  });
  x.fillStyle = MUT; x.font = F(500, 22);
  x.fillText(`${T.sl_foot} priceitkit.com/copilot   ·   ${new Date().toLocaleDateString(LOC, { year: 'numeric', month: 'long', day: 'numeric' })}`, 96, 1036);
  c.toBlob(b => {
    const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'copilot-summary.png';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1500);
  }, 'image/png');
}
slideBtn.addEventListener('click', () => { slide().catch(e => console.warn(e)) });
window.__cxSlide = slide; // used by the page tests

/* ── 6. Embed on your site ─────────────────────────────────────────────────────── */
const embedURL = `https://priceitkit.com/copilot/embed${LG === 'en' ? '' : '?lang=' + LG}`;
const code = `<iframe src="${embedURL}" title="Copilot break-even calculator" width="100%" height="470" style="border:0;max-width:440px;border-radius:16px" loading="lazy"></iframe>`;
const emb = el('section', 'band cx-embed');
emb.innerHTML = `<div class="card"><details class="cx-fold" id="cx-e-fold"><summary><h2 id="cx-e-t">${esc(T.e_t)}</h2><span class="cx-peek">${esc(P.e)}</span></summary><div class="cx-ecard"><div class="cx-etext"><p class="sub">${esc(T.e_s)}</p>
<label for="cx-code" class="cx-dl">${esc(T.e_code)}</label><textarea id="cx-code" rows="4" readonly>${esc(code)}</textarea>
<div class="btns"><button type="button" class="p" id="cx-ecopy">${esc(T.e_copy)}</button></div></div>
<div class="cx-eprev"><span class="cx-dl">${esc(T.e_prev)}</span><iframe src="embed.html${LG === 'en' ? '' : '?lang=' + LG}" title="${esc(T.e_prev)}" loading="lazy"></iframe></div></div></details></div>`;
const notes = document.querySelector('.band.notes');
notes.parentNode.insertBefore(emb, notes);
$('cx-code').addEventListener('focus', e => e.target.select());
$('cx-ecopy').addEventListener('click', async () => {
  const b = $('cx-ecopy'), lab = T.e_copy;
  try { await navigator.clipboard.writeText(code); b.textContent = T.e_copied } catch (e) { $('cx-code').select(); try { document.execCommand('copy'); b.textContent = T.e_copied } catch (e2) {} }
  setTimeout(() => b.textContent = lab, 1800);
});

/* Range sliders show their filled part (used by the CSS). */
const paint = r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%');
document.querySelectorAll('input[type=range]').forEach(r => { paint(r); r.addEventListener('input', () => paint(r)) });
hooks.push(() => document.querySelectorAll('input[type=range]').forEach(paint));

/* ══ Round 2: share card, compare plans, 30-day pilot, report link ══════════════ */
const N = {
en: { card_btn: 'Share my result', card_h: 'Our Copilot break-even', card_sub: 'saved per active person each month pays for premium Copilot',
  card_ret: r => `${r} return`, card_pay: p => `Payback: ${p}`, card_cta: 'Run your own numbers, free:', card_text: be => `Our premium Copilot break-even: ${be} saved per person a month. Run your own numbers:`, card_done: 'Image saved, caption copied',
  pl_t: 'Compare plans', pl_s: 'Save the current numbers as plan A or B, change anything, then compare them side by side.', pl_saveA: 'Save as plan A', pl_saveB: 'Save as plan B',
  pl_now: 'Current', pl_A: 'Plan A', pl_B: 'Plan B', pl_open: 'Open', pl_clear: 'Clear', pl_empty: 'Save a plan to start comparing.',
  pl_rows: ['People', 'Licence', 'Seats really used', 'Premium-only time saved', 'Cost per month', 'Time value per month', 'Return on the licence', 'Net value, first year', 'Payback', 'Break-even'],
  week: ' min a week', pl_win: n => `${n} has the higher net value in the first year.`, pl_same: 'Both plans have the same net value.',
  pi_t: '30-day pilot', pi_s: 'Start a pilot with today\'s estimate. On day 30, put in what really happened and see whether to expand, hold or cut back.',
  pi_start: 'Start a 30-day pilot', pi_link: 'Copy pilot link', pi_ics: 'Add day-30 reminder', pi_end: 'End pilot', copied: 'Copied',
  pi_started: d => `Started ${d}`, pi_day: d => `Day ${d} of 30`, pi_ready: 'Day 30 is here. Put in your real numbers.',
  pi_used: 'Seats really used (%)', pi_mins: 'Premium-only minutes saved a week per person (ask the team)', pi_rep: n => `Use the usage report: ${n}%`,
  pi_h: ['', 'Estimate', 'Actual'], pi_r: ['Seats really used', 'Time saved per person', 'Time value per month', 'Return on the licence'],
  pi_exp: 'Expand: premium is paying for itself with room to spare.', pi_hold: 'Hold: it about breaks even. Keep piloting and coach the light users.',
  pi_cut: 'Cut back: move light users to free Copilot Chat before buying more.', pi_wait: 'Put in the real numbers to see the result.',
  pi_ics1: 'Copilot pilot: day 30 check', pi_icsd: 'Export the Copilot usage report, ask the team how many minutes they save a week, and enter both in the calculator.',
  rp_link: 'See the State of Copilot spend report' },
fr: { card_btn: 'Partager mon résultat', card_h: 'Notre seuil de rentabilité Copilot', card_sub: 'gagnées par personne active chaque mois paient Copilot premium',
  card_ret: r => `Rendement de ${r}`, card_pay: p => `Retour : ${p}`, card_cta: 'Faites vos propres calculs, gratuitement :', card_text: be => `Notre seuil de rentabilité pour Copilot premium : ${be} gagnées par personne par mois. Faites vos calculs :`, card_done: 'Image enregistrée, texte copié',
  pl_t: 'Comparer des scénarios', pl_s: 'Enregistrez les chiffres actuels comme scénario A ou B, changez ce que vous voulez, puis comparez-les côte à côte.', pl_saveA: 'Enregistrer comme A', pl_saveB: 'Enregistrer comme B',
  pl_now: 'Actuel', pl_A: 'Scénario A', pl_B: 'Scénario B', pl_open: 'Ouvrir', pl_clear: 'Effacer', pl_empty: 'Enregistrez un scénario pour commencer à comparer.',
  pl_rows: ['Personnes', 'Licence', 'Licences vraiment utilisées', 'Temps gagné (premium seulement)', 'Coût par mois', 'Valeur du temps par mois', 'Rendement de la licence', 'Valeur nette, première année', 'Retour sur investissement', 'Seuil de rentabilité'],
  week: ' min par semaine', pl_win: n => `${n} a la meilleure valeur nette la première année.`, pl_same: 'Les deux scénarios ont la même valeur nette.',
  pi_t: 'Projet pilote de 30 jours', pi_s: 'Lancez un projet pilote avec l\'estimation d\'aujourd\'hui. Au jour 30, entrez ce qui s\'est vraiment passé pour savoir s\'il faut étendre, maintenir ou réduire.',
  pi_start: 'Lancer un pilote de 30 jours', pi_link: 'Copier le lien du pilote', pi_ics: 'Ajouter un rappel au jour 30', pi_end: 'Terminer le pilote', copied: 'Copié',
  pi_started: d => `Commencé le ${d}`, pi_day: d => `Jour ${d} sur 30`, pi_ready: 'Le jour 30 est arrivé. Entrez vos vrais chiffres.',
  pi_used: 'Licences vraiment utilisées (%)', pi_mins: 'Minutes gagnées par semaine par personne, tâches premium seulement (demandez à l\'équipe)', pi_rep: n => `Utiliser le rapport d'utilisation : ${n} %`,
  pi_h: ['', 'Estimation', 'Réel'], pi_r: ['Licences vraiment utilisées', 'Temps gagné par personne', 'Valeur du temps par mois', 'Rendement de la licence'],
  pi_exp: 'Étendre : premium est rentable, avec de la marge.', pi_hold: 'Maintenir : c\'est à peu près rentable. Poursuivez le pilote et accompagnez les utilisateurs occasionnels.',
  pi_cut: 'Réduire : passez les utilisateurs occasionnels à Copilot Chat gratuit avant d\'acheter plus.', pi_wait: 'Entrez les vrais chiffres pour voir le résultat.',
  pi_ics1: 'Pilote Copilot : bilan du jour 30', pi_icsd: 'Exportez le rapport d\'utilisation de Copilot, demandez à l\'équipe combien de minutes elle gagne par semaine et entrez les deux dans le calculateur.',
  rp_link: 'Voir le rapport sur les dépenses Copilot' },
es: { card_btn: 'Compartir mi resultado', card_h: 'Nuestro punto de equilibrio de Copilot', card_sub: 'ahorrados por persona activa al mes pagan Copilot premium',
  card_ret: r => `Retorno de ${r}`, card_pay: p => `Recuperación: ${p}`, card_cta: 'Calcula tus propias cifras, gratis:', card_text: be => `Nuestro punto de equilibrio de Copilot premium: ${be} ahorrados por persona al mes. Calcula el tuyo:`, card_done: 'Imagen guardada, texto copiado',
  pl_t: 'Comparar planes', pl_s: 'Guarda las cifras actuales como plan A o B, cambia lo que quieras y compáralos lado a lado.', pl_saveA: 'Guardar como plan A', pl_saveB: 'Guardar como plan B',
  pl_now: 'Actual', pl_A: 'Plan A', pl_B: 'Plan B', pl_open: 'Abrir', pl_clear: 'Borrar', pl_empty: 'Guarda un plan para empezar a comparar.',
  pl_rows: ['Personas', 'Licencia', 'Licencias realmente usadas', 'Tiempo ahorrado (solo premium)', 'Costo al mes', 'Valor del tiempo al mes', 'Retorno de la licencia', 'Valor neto, primer año', 'Recuperación', 'Punto de equilibrio'],
  week: ' min por semana', pl_win: n => `${n} tiene el mayor valor neto el primer año.`, pl_same: 'Los dos planes tienen el mismo valor neto.',
  pi_t: 'Piloto de 30 días', pi_s: 'Empieza un piloto con la estimación de hoy. El día 30, ingresa lo que pasó de verdad y sabrás si ampliar, mantener o reducir.',
  pi_start: 'Empezar un piloto de 30 días', pi_link: 'Copiar enlace del piloto', pi_ics: 'Agregar recordatorio del día 30', pi_end: 'Terminar piloto', copied: 'Copiado',
  pi_started: d => `Empezó el ${d}`, pi_day: d => `Día ${d} de 30`, pi_ready: 'Llegó el día 30. Ingresa tus cifras reales.',
  pi_used: 'Licencias realmente usadas (%)', pi_mins: 'Minutos ahorrados por semana por persona, solo tareas premium (pregúntale al equipo)', pi_rep: n => `Usar el informe de uso: ${n} %`,
  pi_h: ['', 'Estimación', 'Real'], pi_r: ['Licencias realmente usadas', 'Tiempo ahorrado por persona', 'Valor del tiempo al mes', 'Retorno de la licencia'],
  pi_exp: 'Ampliar: premium se paga solo y con margen.', pi_hold: 'Mantener: más o menos sale a mano. Sigue el piloto y apoya a quienes casi no lo usan.',
  pi_cut: 'Reducir: pasa a quienes casi no lo usan a Copilot Chat gratis antes de comprar más.', pi_wait: 'Ingresa las cifras reales para ver el resultado.',
  pi_ics1: 'Piloto de Copilot: revisión del día 30', pi_icsd: 'Exporta el informe de uso de Copilot, pregunta al equipo cuántos minutos ahorra por semana e ingresa ambos datos en la calculadora.',
  rp_link: 'Ver el informe del gasto en Copilot' },
hi: { card_btn: 'मेरा नतीजा शेयर करें', card_h: 'हमारा Copilot ब्रेक-ईवन', card_sub: 'हर सक्रिय व्यक्ति के हर महीने बचें तो प्रीमियम Copilot की लागत निकल आती है',
  card_ret: r => `${r} रिटर्न`, card_pay: p => `लागत वसूली: ${p}`, card_cta: 'अपने आंकड़े मुफ़्त में निकालें:', card_text: be => `हमारा प्रीमियम Copilot ब्रेक-ईवन: हर व्यक्ति के हर महीने ${be}। अपने आंकड़े निकालें:`, card_done: 'इमेज सहेजी गई, कैप्शन कॉपी हुआ',
  pl_t: 'योजनाओं की तुलना', pl_s: 'मौजूदा आंकड़ों को योजना A या B के रूप में सहेजें, कुछ भी बदलें, फिर दोनों को साथ-साथ देखें।', pl_saveA: 'योजना A के रूप में सहेजें', pl_saveB: 'योजना B के रूप में सहेजें',
  pl_now: 'मौजूदा', pl_A: 'योजना A', pl_B: 'योजना B', pl_open: 'खोलें', pl_clear: 'हटाएं', pl_empty: 'तुलना शुरू करने के लिए एक योजना सहेजें।',
  pl_rows: ['लोग', 'लाइसेंस', 'वास्तव में उपयोग हुई सीटें', 'बचा समय (सिर्फ़ प्रीमियम)', 'मासिक लागत', 'समय का मासिक मूल्य', 'लाइसेंस पर रिटर्न', 'शुद्ध मूल्य, पहला साल', 'लागत वसूली', 'ब्रेक-ईवन'],
  week: ' मिनट प्रति सप्ताह', pl_win: n => `पहले साल में ${n} का शुद्ध मूल्य ज़्यादा है।`, pl_same: 'दोनों योजनाओं का शुद्ध मूल्य बराबर है।',
  pi_t: '30 दिन का पायलट', pi_s: 'आज के अनुमान के साथ पायलट शुरू करें। 30वें दिन असली आंकड़े डालें और देखें कि बढ़ाना है, रोकना है या घटाना है।',
  pi_start: '30 दिन का पायलट शुरू करें', pi_link: 'पायलट लिंक कॉपी करें', pi_ics: '30वें दिन का रिमाइंडर जोड़ें', pi_end: 'पायलट खत्म करें', copied: 'कॉपी हो गया',
  pi_started: d => `${d} को शुरू`, pi_day: d => `30 में से दिन ${d}`, pi_ready: '30वां दिन आ गया। अपने असली आंकड़े डालें।',
  pi_used: 'वास्तव में उपयोग हुई सीटें (%)', pi_mins: 'प्रति व्यक्ति प्रति सप्ताह बचे मिनट, सिर्फ़ प्रीमियम काम (टीम से पूछें)', pi_rep: n => `उपयोग रिपोर्ट लें: ${n}%`,
  pi_h: ['', 'अनुमान', 'असल'], pi_r: ['वास्तव में उपयोग हुई सीटें', 'प्रति व्यक्ति बचा समय', 'समय का मासिक मूल्य', 'लाइसेंस पर रिटर्न'],
  pi_exp: 'बढ़ाएं: प्रीमियम अच्छी बढ़त के साथ अपनी लागत निकाल रहा है।', pi_hold: 'रोकें: लगभग बराबर है। पायलट जारी रखें और कम उपयोग करने वालों को सिखाएं।',
  pi_cut: 'घटाएं: और खरीदने से पहले कम उपयोग करने वालों को मुफ़्त Copilot Chat पर ले जाएं।', pi_wait: 'नतीजा देखने के लिए असली आंकड़े डालें।',
  pi_ics1: 'Copilot पायलट: 30वें दिन की जांच', pi_icsd: 'Copilot उपयोग रिपोर्ट निकालें, टीम से पूछें कि वे हर सप्ताह कितने मिनट बचाते हैं, और दोनों कैलकुलेटर में डालें।',
  rp_link: 'Copilot खर्च की रिपोर्ट देखें' },
zh: { card_btn: '分享我的结果', card_h: '我们的 Copilot 盈亏平衡点', card_sub: '每位活跃用户每月节省这么多时间，就能抵消高级版 Copilot 的费用',
  card_ret: r => `回报 ${r}`, card_pay: p => `回本：${p}`, card_cta: '免费计算你自己的数字：', card_text: be => `我们的高级版 Copilot 盈亏平衡点：每人每月节省 ${be}。算算你的：`, card_done: '图片已保存，文字已复制',
  pl_t: '比较方案', pl_s: '把当前数字保存为方案 A 或 B，随意修改后并排比较。', pl_saveA: '保存为方案 A', pl_saveB: '保存为方案 B',
  pl_now: '当前', pl_A: '方案 A', pl_B: '方案 B', pl_open: '打开', pl_clear: '清除', pl_empty: '先保存一个方案再开始比较。',
  pl_rows: ['人数', '许可证', '实际使用的席位', '节省时间（仅高级版）', '每月成本', '每月时间价值', '许可证回报', '第一年净价值', '回本时间', '盈亏平衡点'],
  week: ' 分钟/周', pl_win: n => `${n} 第一年的净价值更高。`, pl_same: '两个方案的净价值相同。',
  pi_t: '30 天试点', pi_s: '用今天的估算开始试点。第 30 天填入真实情况，看是该扩大、维持还是缩减。',
  pi_start: '开始 30 天试点', pi_link: '复制试点链接', pi_ics: '添加第 30 天提醒', pi_end: '结束试点', copied: '已复制',
  pi_started: d => `${d} 开始`, pi_day: d => `第 ${d} 天，共 30 天`, pi_ready: '已到第 30 天。请填入真实数字。',
  pi_used: '实际使用的席位（%）', pi_mins: '每人每周节省的分钟数，仅高级版任务（问问团队）', pi_rep: n => `使用使用情况报告：${n}%`,
  pi_h: ['', '估算', '实际'], pi_r: ['实际使用的席位', '每人节省时间', '每月时间价值', '许可证回报'],
  pi_exp: '扩大：高级版已经回本，而且绰绰有余。', pi_hold: '维持：大致持平。继续试点，并辅导使用较少的人。',
  pi_cut: '缩减：在购买更多之前，先把使用较少的人换回免费版 Copilot Chat。', pi_wait: '填入真实数字后即可看到结果。',
  pi_ics1: 'Copilot 试点：第 30 天检查', pi_icsd: '导出 Copilot 使用情况报告，问团队每周节省多少分钟，然后把两者填入计算器。',
  rp_link: '查看 Copilot 支出报告' } }[LG];

const b64 = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))));
const download = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove() }, 1500) };
const flash = (btn, txt, back) => { btn.textContent = txt; setTimeout(() => btn.textContent = back, 2000) };
const copyTxt = async t => { try { await navigator.clipboard.writeText(t); return true } catch (e) { return false } };
const fmtCur = (n, c, d = 0) => (LOC === 'en-US' && (c === 'USD' || c === 'CAD')) ? (n < 0 ? '−' : '') + (c === 'CAD' ? 'CA$' : 'US$') + Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d }) : new Intl.NumberFormat(LOC, { style: 'currency', currency: c, maximumFractionDigits: d, minimumFractionDigits: d }).format(n);
const SITE = 'https://priceitkit.com/copilot' + (LG === 'en' ? '' : '/' + LG);
const F = (w, s) => `${w} ${s}px Inter, "Noto Sans Devanagari", "Noto Sans SC", system-ui, sans-serif`;

/* ── 7. Share my result: square card for LinkedIn ─────────────────────────────── */
const cardBtn = el('button', '', esc(N.card_btn)); cardBtn.type = 'button'; cardBtn.id = 'cx-card';
topBtns.insertBefore(cardBtn, slideBtn);
async function resultCard() {
  try { await Promise.all(['900 200px Inter', '800 44px Inter', '600 30px Inter'].map(f => document.fonts.load(f))) } catch (e) {}
  const S = 1080, c = document.createElement('canvas'); c.width = S; c.height = S; const x = c.getContext('2d');
  const OR = '#FF7A1A', GR = '#3DDC84';
  const g = x.createLinearGradient(0, 0, S, S); g.addColorStop(0, '#16181f'); g.addColorStop(1, '#0d0f13'); x.fillStyle = g; x.fillRect(0, 0, S, S);
  const rg = x.createRadialGradient(140, 120, 10, 140, 120, 620); rg.addColorStop(0, 'rgba(255,122,26,.28)'); rg.addColorStop(1, 'rgba(255,122,26,0)'); x.fillStyle = rg; x.fillRect(0, 0, S, S);
  x.fillStyle = OR; x.fillRect(0, 0, S, 16); x.fillStyle = GR; x.fillRect(0, S - 16, S, 16);
  x.font = F(900, 28); let sx = 80; [['BUILD IT. ', '#fff'], ['BREAK IT. ', OR], ['PRICE IT.', GR]].forEach(([t, col]) => { x.fillStyle = col; x.fillText(t, sx, 110); sx += x.measureText(t).width });
  x.fillStyle = '#fff'; x.font = F(900, 58); wrap(x, N.card_h, 80, 210, 920, 66, 2);
  const be = $('be').textContent.trim();
  let size = 260; x.font = F(900, size); while (x.measureText(be).width > 920 && size > 120) { size -= 10; x.font = F(900, size) }
  x.fillStyle = OR; x.fillText(be, 72, 330 + size * 0.78);
  x.fillStyle = '#c9cdd6'; x.font = F(700, 38); const y = wrap(x, N.card_sub, 80, 380 + size * 0.78 + 30, 920, 48, 3);
  const chip = (txt, cx, cy, bg, fg) => { x.font = F(800, 36); const w = x.measureText(txt).width + 56; x.fillStyle = bg; x.beginPath(); x.roundRect(cx, cy, w, 76, 38); x.fill(); x.fillStyle = fg; x.fillText(txt, cx + 28, cy + 51); return cx + w + 18 };
  const cy = Math.max(y + 20, 760);
  let nx = chip(N.card_ret($('k4').textContent.trim()), 80, cy, GR, '#0d0f13');
  const pay = N.card_pay($('k6').textContent.trim()); x.font = F(800, 36); if (nx + x.measureText(pay).width + 56 > 1000) nx = 80;
  chip(pay, nx, nx === 80 ? cy + 92 : cy, '#2a2e39', '#fff');
  x.fillStyle = '#a8afbe'; x.font = F(600, 28); x.fillText(N.card_cta, 80, 990);
  x.fillStyle = OR; x.font = F(800, 30); x.fillText('priceitkit.com/copilot', 80, 1032);
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  const text = N.card_text(be) + ' ' + SITE;
  const file = new File([blob], 'copilot-break-even.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] }) && !framed) { try { await navigator.share({ files: [file], text }); return } catch (e) { if (e && e.name === 'AbortError') return } }
  download(blob, 'copilot-break-even.png'); await copyTxt(text); flash(cardBtn, N.card_done, N.card_btn);
}
cardBtn.addEventListener('click', () => { resultCard().catch(e => console.warn(e)) });
window.__cxCard = resultCard;

/* ── 8. Compare plans A and B ─────────────────────────────────────────────────── */
const SK = 'copilot-be-v4-' + LG;
let PLANS = {}; try { PLANS = JSON.parse(store.get('plans') || '{}') || {} } catch (e) { PLANS = {} }
const pl = el('section', 'card cx-plans');
pl.innerHTML = `<h2 id="cx-pl-t">${esc(N.pl_t)}</h2><p class="sub">${esc(N.pl_s)}</p><div class="btns cx-pl-btns"><button type="button" class="p" id="cx-plA">${esc(N.pl_saveA)}</button><button type="button" id="cx-plB">${esc(N.pl_saveB)}</button></div><div id="cx-pl-out" class="cx-tablewrap"></div>`;
const buyGrid = document.querySelector('#tab-buy .grid');
buyGrid.parentNode.insertBefore(pl, buyGrid.nextSibling);
const plT = pl.querySelector('h2'); plT.remove();
const plF = fold(pl, 'cx-pl', plT.outerHTML, Object.keys(PLANS).length > 0);
function snap() {
  const m = model(), setup = Math.max(0, +$('setup').value || 0), lic = $('lic').options[$('lic').selectedIndex];
  let st = null; try { st = localStorage.getItem(SK) } catch (e) {}
  return { st, cur: cur(), ppl: m.ppl, lic: lic ? lic.text.replace(/\s*[（(][^)）]*[)）]/, '') : '', used: Math.round(m.used * 100), mins: m.mins,
    k1: $('k1').textContent, k3: $('k3').textContent, k4: $('k4').textContent, k5: $('k5').textContent, k6: $('k6').textContent, be: $('be').textContent,
    net: (m.val - m.cost) * 12 - setup, t: Date.now() };
}
function plDraw() {
  const cols = [['now', N.pl_now, snap()], ...['A', 'B'].filter(k => PLANS[k]).map(k => [k, N['pl_' + k], PLANS[k]])];
  const out = $('cx-pl-out'), names = Object.keys(PLANS);
  plF.peek(names.length ? names.map(k => N['pl_' + k]).join(' · ') : N.pl_saveA + ' · ' + N.pl_saveB);
  if (cols.length < 2) { out.innerHTML = `<p class="cx-empty">${esc(N.pl_empty)}</p>`; return }
  const row = (lab, f) => `<tr><th scope="row">${esc(lab)}</th>${cols.map(([, , p]) => `<td class="num">${esc(f(p))}</td>`).join('')}</tr>`;
  const R = N.pl_rows;
  let html = `<table class="cx-table cx-cmp"><thead><tr><th></th>${cols.map(([k, n]) => `<th class="num">${esc(n)}${k !== 'now' ? `<span class="cx-plact">${PLANS[k].st ? `<button type="button" data-open="${k}">${esc(N.pl_open)}</button>` : ''}<button type="button" data-clear="${k}">${esc(N.pl_clear)}</button></span>` : ''}</th>`).join('')}</tr></thead><tbody>`;
  html += row(R[0], p => nf(p.ppl)) + row(R[1], p => p.lic) + row(R[2], p => p.used + '%') + row(R[3], p => nf(p.mins) + N.week) + row(R[4], p => p.k1) + row(R[5], p => p.k3) + row(R[6], p => p.k4) + row(R[7], p => p.k5) + row(R[8], p => p.k6) + row(R[9], p => p.be);
  html += '</tbody></table>';
  const saved = cols.filter(c => c[0] !== 'now');
  if (saved.length === 2 && saved[0][2].cur === saved[1][2].cur) {
    const [a, b] = saved; html += `<div class="verdict">${esc(Math.abs(a[2].net - b[2].net) < 1 ? N.pl_same : N.pl_win(a[2].net > b[2].net ? a[1] : b[1]))}</div>`;
  }
  out.innerHTML = html;
}
const savePlan = k => { PLANS[k] = snap(); store.set('plans', JSON.stringify(PLANS)); plF.d.open = true; plDraw() };
$('cx-plA').addEventListener('click', () => savePlan('A'));
$('cx-plB').addEventListener('click', () => savePlan('B'));
$('cx-pl-out').addEventListener('click', ev => {
  const o = ev.target.closest('[data-open]'), c = ev.target.closest('[data-clear]');
  if (c) { delete PLANS[c.dataset.clear]; store.set('plans', JSON.stringify(PLANS)); plDraw() }
  if (o) { const p = PLANS[o.dataset.open]; if (!p || !p.st) return; const s = JSON.parse(p.st); s.tab = 'buy'; location.hash = 's=' + b64(s); location.reload() }
});
hooks.push(plDraw);

/* ── 9. 30-day pilot ─────────────────────────────────────────────────────────── */
let PILOT = null; try { PILOT = JSON.parse(store.get('pilot') || 'null') } catch (e) {}
{ const h = location.hash.match(/[#&]pilot=([^&]+)/); if (h) { try { PILOT = unb64(h[1]); store.set('pilot', JSON.stringify(PILOT)); history.replaceState(null, '', location.pathname + location.search + '#real'); setTimeout(() => { const t = $('tb-real'); if (t) t.click() }, 50) } catch (e) {} } }
const pi = el('section', 'card cx-pilot');
pi.setAttribute('aria-live', 'polite');
pi.innerHTML = `<h2 id="cx-pi-t">${esc(N.pi_t)}</h2><div id="cx-pi-body"></div>`;
const priv = $('r_s'); priv.parentNode.insertBefore(pi, priv.nextSibling);
const piT = pi.querySelector('h2'); piT.remove();
const piF = fold(pi, 'cx-pi', piT.outerHTML, !!PILOT);
const savePilot = () => store.set('pilot', PILOT ? JSON.stringify(PILOT) : '');
function piDraw() {
  const b = $('cx-pi-body');
  if (!PILOT) {
    piF.peek(N.pi_start);
    if (!b.querySelector('#cx-pi-start')) b.innerHTML = `<p class="sub">${esc(N.pi_s)}</p><div class="btns"><button type="button" class="p" id="cx-pi-start">${esc(N.pi_start)}</button></div>`;
    return;
  }
  const P0 = PILOT, start = new Date(P0.d + 'T12:00'), now = new Date();
  const day = Math.max(1, Math.min(30, Math.floor((now - start) / 864e5) + 1));
  piF.peek(N.pi_day(nf(day)));
  const rep = $('aout') && !$('aout').hidden && $('atot') ? (() => { const t = +String($('atot').textContent).replace(/\D/g, ''), a = +String($('aact').textContent).replace(/\D/g, ''); return t ? Math.round(a / t * 100) : null })() : null;
  if (!b.querySelector('#cx-pi-u')) {
    b.innerHTML = `<p class="cx-scope" id="cx-pi-head"></p><div class="cx-prog"><div id="cx-pi-bar"></div></div>
    <div class="cols"><div class="f"><label for="cx-pi-u">${esc(N.pi_used)}</label><input type="number" id="cx-pi-u" min="0" max="100" step="1" inputmode="numeric"></div>
    <div class="f"><label for="cx-pi-m">${esc(N.pi_mins)}</label><input type="number" id="cx-pi-m" min="0" max="600" step="5" inputmode="numeric"></div></div>
    <div class="btns" style="margin-top:0"><button type="button" id="cx-pi-rep" hidden></button></div>
    <div class="cx-tablewrap"><table class="cx-table cx-cmp"><thead><tr>${N.pi_h.map((h, i) => `<th${i ? ' class="num"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody id="cx-pi-tb"></tbody></table></div>
    <div class="verdict" id="cx-pi-v"></div>
    <div class="btns"><button type="button" class="p" id="cx-pi-link">${esc(N.pi_link)}</button><button type="button" id="cx-pi-ics">${esc(N.pi_ics)}</button><button type="button" id="cx-pi-end">${esc(N.pi_end)}</button></div>`;
    if (P0.a) { $('cx-pi-u').value = P0.a.used ?? ''; $('cx-pi-m').value = P0.a.mins ?? '' }
  }
  $('cx-pi-head').textContent = `${N.pi_started(dfmt(start))} · ${day >= 30 ? N.pi_ready : N.pi_day(nf(day))}`;
  $('cx-pi-bar').style.width = (day / 30 * 100) + '%';
  const rb = $('cx-pi-rep'); rb.hidden = rep == null || String(rep) === $('cx-pi-u').value; if (rep != null) { rb.textContent = N.pi_rep(rep); rb.dataset.v = rep }
  const uA = $('cx-pi-u').value === '' ? null : Math.min(100, Math.max(0, +$('cx-pi-u').value)), mA = $('cx-pi-m').value === '' ? null : Math.max(0, +$('cx-pi-m').value);
  const valA = uA != null && mA != null ? mA / 60 * (P0.weeks / 12) * P0.ppl * (uA / 100) * P0.rate : null, roiA = valA != null && P0.cost > 0 ? valA / P0.cost : null;
  const c = P0.cur, x1 = v => (+v.toFixed(1)).toLocaleString(LOC) + '×';
  const rows = [[N.pi_r[0], P0.used + '%', uA != null ? uA + '%' : '—'], [N.pi_r[1], nf(P0.mins) + N.week, mA != null ? nf(mA) + N.week : '—'],
    [N.pi_r[2], fmtCur(P0.val, c), valA != null ? fmtCur(valA, c) : '—'], [N.pi_r[3], x1(P0.roi), roiA != null ? x1(roiA) : '—']];
  $('cx-pi-tb').innerHTML = rows.map(r => `<tr><th scope="row">${esc(r[0])}</th><td class="num">${esc(r[1])}</td><td class="num"><b>${esc(r[2])}</b></td></tr>`).join('');
  const v = $('cx-pi-v');
  v.className = 'verdict' + (roiA == null ? ' cx-muted' : roiA >= 1.5 ? '' : ' bad');
  v.textContent = roiA == null ? N.pi_wait : roiA >= 1.5 ? N.pi_exp : roiA >= 1 ? N.pi_hold : N.pi_cut;
}
pi.addEventListener('click', async ev => {
  const t = ev.target.closest('button'); if (!t) return;
  if (t.id === 'cx-pi-start') {
    const m = model(), d = new Date();
    PILOT = { v: 1, d: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), cur: cur(), ppl: m.ppl, rate: m.rate,
      weeks: Math.min(52, Math.max(30, +$('weeks').value || 52)), mins: m.mins, used: Math.round(m.used * 100), cost: m.cost, val: m.val, roi: m.roi };
    savePilot(); $('cx-pi-body').innerHTML = ''; piDraw();
  } else if (t.id === 'cx-pi-end') { PILOT = null; savePilot(); $('cx-pi-body').innerHTML = ''; piDraw() }
  else if (t.id === 'cx-pi-rep') { $('cx-pi-u').value = t.dataset.v; fire($('cx-pi-u'), 'input') }
  else if (t.id === 'cx-pi-link') { const ok = await copyTxt(location.href.split('#')[0] + '#pilot=' + b64(PILOT)); if (ok) flash(t, N.copied, N.pi_link) }
  else if (t.id === 'cx-pi-ics') {
    const s = new Date(PILOT.d + 'T12:00'), d30 = addDays(s, 29), f = d => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
    const ie = q => String(q).replace(/[\;,]/g, m => '\\' + m), url = location.href.split('#')[0] + '#pilot=' + b64(PILOT);
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Build It Break It Price It//Copilot Calculator//EN', 'BEGIN:VEVENT', `UID:copilot-pilot-${PILOT.d}@priceitkit.com`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`, `DTSTART;VALUE=DATE:${f(d30)}`, `DTEND;VALUE=DATE:${f(addDays(d30, 1))}`, `SUMMARY:${ie(N.pi_ics1)}`,
      `DESCRIPTION:${ie(N.pi_icsd + ' ' + url)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${ie(N.pi_ics1)}`, 'TRIGGER:-PT15H', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    download(new Blob([ics], { type: 'text/calendar' }), 'copilot-pilot-day-30.ics');
  }
});
pi.addEventListener('input', ev => { if (PILOT && (ev.target.id === 'cx-pi-u' || ev.target.id === 'cx-pi-m')) { PILOT.a = { used: $('cx-pi-u').value, mins: $('cx-pi-m').value }; savePilot() } });
hooks.push(piDraw);

/* ── 10. Link to the State of Copilot spend report ───────────────────────────── */
{ const a = el('a', 'cx-rlink', esc(N.rp_link) + ' →'); a.href = 'report.html' + (LG === 'en' ? '' : '?lang=' + LG); bench.querySelector('.cx-fine').after(a) }

/* ══ Simple mode: three questions, one answer (default view) ═════════════════════ */
const SM = {
en: { badge: '3 quick questions · about 30 seconds', q1: 'How many people would get premium Copilot?', q1s: 'Tap a number or type your own.',
  q2: 'What takes up most of their week?', q2s: 'Pick all that fit.', o: { meet: 'Meetings', mail: 'Email', docs: 'Reports and documents' },
  q3: 'Roughly what is one hour of their time worth?', q3s: 'Pay plus benefits. A guess is fine.', unsure: 'Not sure',
  next: 'Next', back: 'Back', see: 'See my answer', step: (i, n) => `Step ${i} of ${n}`,
  yes: 'Yes. Premium Copilot should pay for itself.', no: 'Not yet. Start with free Copilot Chat.', none: 'Free Copilot Chat is probably enough.',
  noneTxt: 'Premium mostly helps inside meetings, email and your own files. If those aren\'t a big part of the week, start with the free version that comes with Microsoft 365.',
  need: (m, w) => `Each person needs to save ${m} minutes a month. That's about ${w} minutes a week.`,
  pay: (c, v) => `You'd pay ${c} a month. The time saved is worth about ${v} a month.`,
  tipYes: 'Next step: try it with a few people for 30 days before buying for everyone.', tipNo: 'Next step: give premium only to the people who live in meetings and email.',
  again: 'Start over', full: 'Open the full calculator', simple: 'Simple mode', share: 'Share my result', cur: 'Currency' },
fr: { badge: '3 petites questions · environ 30 secondes', q1: 'Combien de personnes auraient Copilot premium?', q1s: 'Touchez un nombre ou entrez le vôtre.',
  q2: 'Qu\'est-ce qui occupe le plus leur semaine?', q2s: 'Choisissez tout ce qui s\'applique.', o: { meet: 'Réunions', mail: 'Courriels', docs: 'Rapports et documents' },
  q3: 'Combien vaut environ une heure de leur temps?', q3s: 'Salaire et avantages. Une estimation suffit.', unsure: 'Je ne sais pas',
  next: 'Suivant', back: 'Retour', see: 'Voir ma réponse', step: (i, n) => `Étape ${i} sur ${n}`,
  yes: 'Oui. Copilot premium devrait être rentable.', no: 'Pas encore. Commencez avec Copilot Chat gratuit.', none: 'Copilot Chat gratuit suffit probablement.',
  noneTxt: 'Premium aide surtout dans les réunions, les courriels et vos propres fichiers. Si ce n\'est pas une grande partie de la semaine, commencez avec la version gratuite incluse dans Microsoft 365.',
  need: (m, w) => `Chaque personne doit gagner ${m} minutes par mois, soit environ ${w} minutes par semaine.`,
  pay: (c, v) => `Vous paieriez ${c} par mois. Le temps gagné vaut environ ${v} par mois.`,
  tipYes: 'Prochaine étape : essayez avec quelques personnes pendant 30 jours avant d\'en acheter pour tout le monde.', tipNo: 'Prochaine étape : donnez premium seulement à ceux qui vivent dans les réunions et les courriels.',
  again: 'Recommencer', full: 'Ouvrir le calculateur complet', simple: 'Mode simple', share: 'Partager mon résultat', cur: 'Devise' },
es: { badge: '3 preguntas rápidas · unos 30 segundos', q1: '¿Cuántas personas tendrían Copilot premium?', q1s: 'Toca un número o escribe el tuyo.',
  q2: '¿Qué ocupa la mayor parte de su semana?', q2s: 'Elige todo lo que aplique.', o: { meet: 'Reuniones', mail: 'Correo', docs: 'Informes y documentos' },
  q3: '¿Cuánto vale más o menos una hora de su tiempo?', q3s: 'Sueldo más prestaciones. Una estimación está bien.', unsure: 'No sé',
  next: 'Siguiente', back: 'Atrás', see: 'Ver mi respuesta', step: (i, n) => `Paso ${i} de ${n}`,
  yes: 'Sí. Copilot premium debería pagarse solo.', no: 'Todavía no. Empieza con Copilot Chat gratis.', none: 'Copilot Chat gratis probablemente basta.',
  noneTxt: 'Premium ayuda sobre todo en reuniones, correo y tus propios archivos. Si eso no es gran parte de la semana, empieza con la versión gratis que viene con Microsoft 365.',
  need: (m, w) => `Cada persona necesita ahorrar ${m} minutos al mes. Son unos ${w} minutos por semana.`,
  pay: (c, v) => `Pagarías ${c} al mes. El tiempo ahorrado vale unos ${v} al mes.`,
  tipYes: 'Siguiente paso: pruébalo con pocas personas durante 30 días antes de comprar para todos.', tipNo: 'Siguiente paso: da premium solo a quienes viven en reuniones y correo.',
  again: 'Empezar de nuevo', full: 'Abrir la calculadora completa', simple: 'Modo simple', share: 'Compartir mi resultado', cur: 'Moneda' },
hi: { badge: '3 छोटे सवाल · लगभग 30 सेकंड', q1: 'कितने लोगों को प्रीमियम Copilot मिलेगा?', q1s: 'कोई संख्या चुनें या अपनी लिखें।',
  q2: 'उनके सप्ताह का ज़्यादातर समय किसमें जाता है?', q2s: 'जो भी लागू हो, सब चुनें।', o: { meet: 'मीटिंग', mail: 'ईमेल', docs: 'रिपोर्ट और दस्तावेज़' },
  q3: 'उनके एक घंटे के समय की कीमत लगभग कितनी है?', q3s: 'वेतन और लाभ मिलाकर। अंदाज़ा भी ठीक है।', unsure: 'पता नहीं',
  next: 'आगे', back: 'पीछे', see: 'मेरा जवाब देखें', step: (i, n) => `चरण ${i} / ${n}`,
  yes: 'हाँ। प्रीमियम Copilot अपनी लागत निकाल लेगा।', no: 'अभी नहीं। मुफ़्त Copilot Chat से शुरू करें।', none: 'मुफ़्त Copilot Chat शायद काफ़ी है।',
  noneTxt: 'प्रीमियम ज़्यादातर मीटिंग, ईमेल और आपकी अपनी फ़ाइलों में मदद करता है। अगर ये सप्ताह का बड़ा हिस्सा नहीं हैं, तो Microsoft 365 के साथ आने वाले मुफ़्त संस्करण से शुरू करें।',
  need: (m, w) => `हर व्यक्ति को महीने में ${m} मिनट बचाने होंगे। यानी हर सप्ताह लगभग ${w} मिनट।`,
  pay: (c, v) => `आप हर महीने ${c} देंगे। बचे समय की कीमत लगभग ${v} प्रति माह है।`,
  tipYes: 'अगला कदम: सबके लिए खरीदने से पहले कुछ लोगों के साथ 30 दिन आज़माएं।', tipNo: 'अगला कदम: प्रीमियम सिर्फ़ उन्हें दें जिनका दिन मीटिंग और ईमेल में जाता है।',
  again: 'फिर से शुरू करें', full: 'पूरा कैलकुलेटर खोलें', simple: 'आसान मोड', share: 'मेरा नतीजा शेयर करें', cur: 'मुद्रा' },
zh: { badge: '3 个简单问题 · 约 30 秒', q1: '有多少人会用高级版 Copilot？', q1s: '点一个数字，或输入你自己的。',
  q2: '他们一周的时间主要花在哪里？', q2s: '可多选。', o: { meet: '会议', mail: '邮件', docs: '报告和文档' },
  q3: '他们一小时的时间大约值多少钱？', q3s: '工资加福利。估一下就行。', unsure: '不确定',
  next: '下一步', back: '返回', see: '看我的结果', step: (i, n) => `第 ${i} 步，共 ${n} 步`,
  yes: '是的。高级版 Copilot 应该能回本。', no: '暂时不划算。先从免费版 Copilot Chat 开始。', none: '免费版 Copilot Chat 可能就够了。',
  noneTxt: '高级版主要在会议、邮件和你自己的文件里发挥作用。如果这些不是一周的主要部分，先用 Microsoft 365 自带的免费版。',
  need: (m, w) => `每人每月需要节省 ${m} 分钟，大约每周 ${w} 分钟。`,
  pay: (c, v) => `你每月要付 ${c}。节省的时间每月大约值 ${v}。`,
  tipYes: '下一步：先让几个人试用 30 天，再决定是否给所有人购买。', tipNo: '下一步：只给整天开会和处理邮件的人买高级版。',
  again: '重新开始', full: '打开完整计算器', simple: '简单模式', share: '分享我的结果', cur: '货币' } }[LG];

const SMQ = { ppl: 20, acts: new Set(['meet', 'mail']), rate: null, step: 1 };
try { const s = JSON.parse(store.get('simple') || 'null'); if (s) { SMQ.ppl = s.ppl || 20; SMQ.acts = new Set(s.acts || []); SMQ.rate = s.rate || null } } catch (e) {}
const saveSM = () => store.set('simple', JSON.stringify({ ppl: SMQ.ppl, acts: [...SMQ.acts], rate: SMQ.rate }));
const sm = el('section', 'cx-simple'); sm.id = 'cx-simple'; sm.setAttribute('aria-live', 'polite');
const lede = document.querySelector('.lede'); lede.after(sm);
const modeBtn = el('button', 'cx-modebtn', esc(SM.simple)); modeBtn.type = 'button';
document.querySelector('.top .topl').appendChild(modeBtn);
const rateChips = () => { const c = cur(); if (c === 'INR') return [1000, 2000, 3500, 5000]; const f = (PRICE1[c] || 30) / 30; return [30, 50, 75, 100].map(v => c === 'USD' ? v : Math.round(v * f / 5) * 5) };
function smApply() {
  const MAP = { meet: [[9, 10, 11, 12], 'm', 20], mail: [[5, 6, 7], 'e', 25], docs: [[3, 4, 13, 14], 'r', 15] };
  const set = new Set(); ['m', 'e', 'r'].forEach(k => setv(k, 0));
  SMQ.acts.forEach(a => { const [t, k, v] = MAP[a]; t.forEach(i => set.add(i)); setv(k, v) });
  applyTasks(set); setv('ppl', SMQ.ppl); setv('rate', SMQ.rate || rateChips()[1]);
}
function smDraw() {
  const s = SMQ.step, prog = s <= 3 ? `<div class="cx-sm-prog" aria-hidden="true">${[1, 2, 3].map(i => `<span class="${i <= s ? 'on' : ''}"></span>`).join('')}</div><p class="cx-sm-step">${esc(SM.step(s, 3))}</p>` : '';
  let h = `<div class="cx-sm-card">${prog}`;
  if (s === 1) {
    h += `<p class="cx-sm-badge">${esc(SM.badge)}</p><h2 class="cx-sm-q">${esc(SM.q1)}</h2><p class="cx-sm-hint">${esc(SM.q1s)}</p>
    <div class="cx-sm-chips">${[5, 10, 25, 50, 100].map(n => `<button type="button" data-ppl="${n}" aria-pressed="${SMQ.ppl === n}">${nf(n)}</button>`).join('')}</div>
    <div class="cx-sm-num"><button type="button" data-d="-1" aria-label="−1">−</button><input id="cx-sm-ppl" type="number" min="1" inputmode="numeric" value="${SMQ.ppl}" aria-label="${esc(SM.q1)}"><button type="button" data-d="1" aria-label="+1">+</button></div>`;
  } else if (s === 2) {
    h += `<h2 class="cx-sm-q">${esc(SM.q2)}</h2><p class="cx-sm-hint">${esc(SM.q2s)}</p>
    <div class="cx-sm-opts">${Object.keys(SM.o).map(k => `<button type="button" data-act="${k}" aria-pressed="${SMQ.acts.has(k)}"><span class="cx-sm-ic cx-ic-${k}" aria-hidden="true"></span>${esc(SM.o[k])}</button>`).join('')}</div>`;
  } else if (s === 3) {
    const chips = rateChips();
    h += `<h2 class="cx-sm-q">${esc(SM.q3)}</h2><p class="cx-sm-hint">${esc(SM.q3s)}</p>
    <div class="cx-sm-chips">${chips.map(v => `<button type="button" data-rate="${v}" aria-pressed="${SMQ.rate === v}">${esc(money(v))}</button>`).join('')}<button type="button" data-rate="0" aria-pressed="false">${esc(SM.unsure)}</button></div>
    <div class="cx-sm-cur"><span>${esc(SM.cur)}</span>${['USD', 'CAD', 'GBP', 'EUR', 'INR'].map(c => `<button type="button" data-cur="${c}" aria-pressed="${cur() === c}">${c}</button>`).join('')}</div>`;
  } else {
    smApply();
    const m = model(), none = SMQ.acts.size === 0, ok = m.roi >= 1;
    const title = none ? SM.none : ok ? SM.yes : SM.no;
    h += `<div class="cx-sm-res ${none ? 'free' : ok ? 'yes' : 'no'}"><h2 class="cx-sm-big">${esc(title)}</h2>`;
    if (none) h += `<p class="cx-sm-txt">${esc(SM.noneTxt)}</p>`;
    else h += `<div class="cx-sm-num-big">${esc($('be').textContent)}</div><p class="cx-sm-txt"><b>${esc(SM.need(nf(m.be, 0), nf(Math.max(1, Math.round(m.be / (52 / 12)))))) }</b></p><p class="cx-sm-txt">${esc(SM.pay(money(m.cost), money(m.val)))}</p><p class="cx-sm-tip">${esc(ok ? SM.tipYes : SM.tipNo)}</p>`;
    h += `</div><div class="cx-sm-nav end">${none ? '' : `<button type="button" class="p" data-go="share">${esc(SM.share)}</button>`}<button type="button" data-go="full">${esc(SM.full)}</button><button type="button" data-go="again">${esc(SM.again)}</button></div>`;
  }
  if (s <= 3) h += `<div class="cx-sm-nav">${s > 1 ? `<button type="button" data-go="back">← ${esc(SM.back)}</button>` : '<span></span>'}<button type="button" class="p" data-go="next">${esc(s === 3 ? SM.see : SM.next)} →</button></div>`;
  h += `</div>${s <= 3 ? `<button type="button" class="cx-sm-skip" data-go="full">${esc(SM.full)}</button>` : ''}`;
  sm.innerHTML = h;
  const f = sm.querySelector('.cx-sm-q, .cx-sm-big'); if (f && smFocus) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }) }
}
let smFocus = false;
const setMode = (simple, scroll) => {
  document.body.classList.toggle('cx-s', simple); store.set('mode', simple ? 'simple' : 'full');
  modeBtn.hidden = simple;
  if (simple) { smFocus = false; smDraw() }
  if (scroll) window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
};
sm.addEventListener('click', ev => {
  const b = ev.target.closest('button'); if (!b) return; smFocus = true;
  if (b.dataset.ppl) { SMQ.ppl = +b.dataset.ppl; saveSM(); smDraw(); return }
  if (b.dataset.d) { SMQ.ppl = Math.max(1, (+$('cx-sm-ppl').value || 1) + +b.dataset.d); saveSM(); smDraw(); return }
  if (b.dataset.act) { const k = b.dataset.act; SMQ.acts.has(k) ? SMQ.acts.delete(k) : SMQ.acts.add(k); saveSM(); smDraw(); return }
  if (b.dataset.rate) { SMQ.rate = +b.dataset.rate || rateChips()[1]; saveSM(); SMQ.step = 4; smDraw(); return }
  if (b.dataset.cur) { if ($('cur-' + b.dataset.cur)) $('cur-' + b.dataset.cur).click(); SMQ.rate = null; smDraw(); return }
  const g = b.dataset.go;
  if (g === 'next') { if (SMQ.step === 3 && !SMQ.rate) SMQ.rate = rateChips()[1]; SMQ.step++; saveSM(); smDraw() }
  else if (g === 'back') { SMQ.step--; smDraw() }
  else if (g === 'again') { SMQ.step = 1; smDraw() }
  else if (g === 'full') { smApply(); setMode(false, true) }
  else if (g === 'share') { resultCard().catch(e => console.warn(e)) }
});
sm.addEventListener('input', ev => { if (ev.target.id === 'cx-sm-ppl') { SMQ.ppl = Math.max(1, +ev.target.value || 1); saveSM(); sm.querySelectorAll('[data-ppl]').forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.ppl === SMQ.ppl))) } });
sm.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.id === 'cx-sm-ppl') { ev.preventDefault(); SMQ.step = 2; smFocus = true; smDraw() } });
modeBtn.addEventListener('click', () => { SMQ.step = 1; setMode(true, true) });
{ const h = location.hash; const deep = /[#&](s|pilot)=/.test(h) || /^#(buy|agents|company|real)$/.test(h); setMode(!deep && store.get('mode') !== 'full', false) }

/* ══ Ask about your result: Copilot Studio agent in a slide-out panel ═══════════ */
const ASK_URL = 'https://copilotstudio.microsoft.com/environments/86bc6216-298f-e7b4-994d-efd47a6026f6/bots/sgnl_copilotcalculatorhelper_KrWWH4/webchat?__version__=2&enableFileAttachment=false&cliAgent=true';
const AK = { en: ['Ask about your result', 'Close', 'Answers come from an AI agent built in Copilot Studio. It can be wrong, so check anything important. Don\'t share personal or company details.'],
  fr: ['Questions sur votre résultat', 'Fermer', 'Les réponses viennent d\'un agent IA conçu dans Copilot Studio. Il peut se tromper : vérifiez tout ce qui est important. Ne partagez aucun renseignement personnel ni d\'entreprise.'],
  es: ['Pregunta sobre tu resultado', 'Cerrar', 'Las respuestas vienen de un agente de IA creado en Copilot Studio. Puede equivocarse, así que revisa lo importante. No compartas datos personales ni de tu empresa.'],
  hi: ['अपने नतीजे के बारे में पूछें', 'बंद करें', 'जवाब Copilot Studio में बने एक AI एजेंट से आते हैं। यह गलत हो सकता है, इसलिए ज़रूरी बातें जांच लें। निजी या कंपनी की जानकारी साझा न करें।'],
  zh: ['询问你的结果', '关闭', '回答来自用 Copilot Studio 构建的 AI 智能体，可能出错，重要内容请自行核实。请勿分享个人或公司信息。'] }[LG];
const askBtn = el('button', 'cx-ask', `<span class="cx-ask-ic" aria-hidden="true"></span><span>${esc(AK[0])}</span>`); askBtn.type = 'button'; askBtn.setAttribute('aria-haspopup', 'dialog');
const askPanel = el('div', 'cx-askp'); askPanel.setAttribute('role', 'dialog'); askPanel.setAttribute('aria-label', AK[0]); askPanel.hidden = true;
askPanel.innerHTML = `<div class="cx-askh"><b>${esc(AK[0])}</b><button type="button" class="cx-askx" aria-label="${esc(AK[1])}">✕</button></div><p class="cx-askn">${esc(AK[2])}</p><div class="cx-askf"></div>`;
document.body.append(askBtn, askPanel);
const askOpen = o => {
  askPanel.hidden = !o; askBtn.hidden = o;
  if (o && !askPanel.querySelector('iframe')) { const f = document.createElement('iframe'); f.src = ASK_URL; f.title = AK[0]; f.setAttribute('allow', 'clipboard-write'); askPanel.querySelector('.cx-askf').appendChild(f) }
  if (o) askPanel.querySelector('.cx-askx').focus(); else askBtn.focus();
};
askBtn.addEventListener('click', () => askOpen(true));
askPanel.querySelector('.cx-askx').addEventListener('click', () => askOpen(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !askPanel.hidden) askOpen(false) });

refresh();
})();
