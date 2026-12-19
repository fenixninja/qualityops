document.addEventListener('DOMContentLoaded', () => {
      const LS_PFX = 'sqp2026_v1_';
      const lsGet = (k, fb) => { try { const v = localStorage.getItem(LS_PFX + k); return v ? JSON.parse(v) : fb; } catch { return fb; } };
      const lsSet = (k, v) => { try { localStorage.setItem(LS_PFX + k, JSON.stringify(v)); } catch {} };

      document.getElementById('btn-reset-all').addEventListener('click', () => {
        try {
          Object.keys(localStorage).forEach((k) => { if (k.startsWith(LS_PFX)) localStorage.removeItem(k); });
        } catch {}
        location.reload();
      });

      // Clipboard seguro
      function copyText(text, btn) {
        const ok = () => {
          const prev = btn.textContent;
          btn.textContent = '¡Copiado!';
          btn.classList.add('!bg-[#F25C1F]', '!text-white');
          setTimeout(() => { btn.textContent = prev; btn.classList.remove('!bg-[#F25C1F]', '!text-white'); }, 1400);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(ok).catch(() => fallbackCopy(text, ok));
        } else fallbackCopy(text, ok);
      }
      function fallbackCopy(text, cb) {
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); } catch {}
        document.body.removeChild(ta); cb();
      }

      // Tooltip flotante
      const tip = document.getElementById('tooltip');
      function showTip(e, html) { tip.innerHTML = html; tip.classList.add('visible'); tip.setAttribute('aria-hidden', 'false'); moveTip(e); }
      function moveTip(e) {
        const cx = e.clientX || (e.touches && e.touches[0].clientX) || 0;
        const cy = e.clientY || (e.touches && e.touches[0].clientY) || 0;
        let x = cx + 14, y = cy + 14;
        const r = tip.getBoundingClientRect();
        if (x + r.width > window.innerWidth - 10) x = cx - r.width - 14;
        if (y + r.height > window.innerHeight - 10) y = cy - r.height - 14;
        tip.style.left = Math.max(8, x) + 'px';
        tip.style.top = Math.max(8, y) + 'px';
      }
      function hideTip() { tip.classList.remove('visible'); tip.setAttribute('aria-hidden', 'true'); }

      function bindTips(container) {
        container.querySelectorAll('[data-tip]').forEach((el) => {
          el.addEventListener('mouseenter', (e) => showTip(e, el.dataset.tip));
          el.addEventListener('mousemove', moveTip);
          el.addEventListener('mouseleave', hideTip);
        });
      }

      // Helper para barras horizontales SVG
      function renderHBars(targetId, data, color, maxVal) {
        const wrap = document.getElementById(targetId);
        const mx = maxVal || Math.max(...data.map((d) => d[1])) * 1.15;
        const rowH = 26, w = 520, lblW = 195, valW = 52;
        const barArea = w - lblW - valW;
        const h = data.length * rowH + 8;
        const rows = data.map(([lbl, val, customCol], i) => {
          const y = i * rowH + 6;
          const bw = Math.max(3, (val / mx) * barArea);
          const col = customCol || color;
          const tipTxt = `<strong>${lbl}</strong><br>Valor: <b>${val.toFixed(1).replace('.', ',')}%</b>`;
          return `<g class="cursor-pointer" data-tip="${tipTxt.replace(/"/g, '&quot;')}">
            <text x="${lblW - 8}" y="${y + 14}" text-anchor="end" font-size="11" fill="#F2F2F0">${lbl.length > 30 ? lbl.slice(0, 29) + '…' : lbl}</text>
            <rect x="${lblW}" y="${y + 3}" width="${barArea}" height="15" rx="4" fill="rgba(242,242,240,0.08)" />
            <rect x="${lblW}" y="${y + 3}" width="${bw}" height="15" rx="4" fill="${col}" />
            <text x="${lblW + barArea + 8}" y="${y + 14}" font-size="10.5" font-weight="700" font-family="JetBrains Mono, monospace" fill="#F2F2F0">${val.toFixed(1).replace('.', ',')}%</text>
          </g>`;
        }).join('');
        wrap.innerHTML = `<svg viewBox="0 0 ${w} ${h}" class="w-full h-auto" style="max-width:760px;">${rows}</svg>`;
        bindTips(wrap);
      }

      // Helper para barras verticales SVG
      function renderVBars(targetId, data, color) {
        const wrap = document.getElementById(targetId);
        const w = 500, h = 190, pl = 10, pr = 10, pt = 22, pb = 42;
        const mx = Math.max(...data.map((d) => d[1])) * 1.18;
        const step = (w - pl - pr) / data.length;
        const bw = Math.min(48, step * 0.62);
        const bars = data.map(([lbl, val, col], i) => {
          const x = pl + i * step + (step - bw) / 2;
          const bh = (val / mx) * (h - pt - pb);
          const y = h - pb - bh;
          const c = col || color;
          const tipTxt = `<strong>${lbl}</strong><br><b>${val.toFixed(1).replace('.', ',')}%</b>`;
          return `<g class="cursor-pointer" data-tip="${tipTxt.replace(/"/g, '&quot;')}">
            <rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="4" fill="${c}" />
            <text x="${x + bw / 2}" y="${y - 5}" text-anchor="middle" font-size="10" font-weight="700" font-family="JetBrains Mono, monospace" fill="#F2F2F0">${val.toFixed(1).replace('.', ',')}%</text>
            <text x="${x + bw / 2}" y="${h - pb + 14}" text-anchor="middle" font-size="9.5" fill="rgba(242,242,240,0.68)">${lbl.split(' ')[0]}</text>
            <text x="${x + bw / 2}" y="${h - pb + 26}" text-anchor="middle" font-size="9" fill="rgba(242,242,240,0.52)">${lbl.split(' ').slice(1).join(' ')}</text>
          </g>`;
        }).join('');
        wrap.innerHTML = `<svg viewBox="0 0 ${w} ${h}" class="w-full h-auto" style="max-width:640px;">${bars}<line x1="${pl}" y1="${h - pb}" x2="${w - pr}" y2="${h - pb}" stroke="rgba(242,242,240,0.16)"/></svg>`;
        bindTips(wrap);
      }

      // Navegación por pestañas
      const navTabs = document.querySelectorAll('.nav-tab');
      const tabPanels = document.querySelectorAll('.tab-panel');
      function goTab(id) {
        navTabs.forEach((t) => { const on = t.dataset.tab === id; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); });
        tabPanels.forEach((p) => p.classList.toggle('active', p.id === 'tab-' + id));
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      navTabs.forEach((b) => b.addEventListener('click', () => goTab(b.dataset.tab)));
      document.querySelectorAll('.kpi-jump').forEach((b) => b.addEventListener('click', () => goTab(b.dataset.goto)));

      // Acordeones genéricos (incluyendo muestra)
      document.querySelectorAll('.accordion-item > button').forEach((b) => {
        b.addEventListener('click', () => b.parentElement.classList.toggle('open'));
      });

      // ================= PESTAÑA 1 =================
      const roles = {
        cto: {
          name: 'CTO / VP Ingeniería',
          findings: ['El 53% del código ya es asistido por IA y el 61,3% ve más demanda de QA.', 'Solo el 26,6% de QA y el 9% de AppSec están plenamente integrados en CI/CD.', 'El 68% ve alto valor en alinear QA y seguridad, pero solo el 33% confía en escalarlos juntos.'],
          risk: 'Acelerar releases (37% prioriza velocidad) sin quality gates unificados acumula deuda técnica y brechas.',
          tasks: ['Definir un único owner de riesgo de release (RACI claro).', 'Unificar métricas DORA con tasa de fuga de defectos y CVEs críticos.', 'Exigir SDD/TDD en cambios críticos generados con IA.', 'Consolidar el gasto de herramientas QA y seguridad antes de sumar otra IA.']
        },
        qa: {
          name: 'QA Lead',
          findings: ['El 57% de pruebas están automatizadas; las E2E integradas (10,5%) lideran los retos.', 'Solo el 17,2% reporta mejoras significativas de IA en testing.', 'El 44,6% de equipos QA están infradotados.'],
          risk: 'Convertirse en el cuello de botella manual intentando absorber el volumen de código generado por IA.',
          tasks: ['Adoptar pruebas de contrato/API y Test Impact Analysis.', 'Integrar suites críticas en Pull Requests para feedback rápido.', 'Priorizar cobertura basada en riesgo frente a scripts E2E frágiles.', 'Documentar casos borde y invariantes antes de que la IA escriba código.']
        },
        ciso: {
          name: 'CISO / AppSec',
          findings: ['Solo el 51% de alertas de seguridad son verdaderos positivos (49% ruido).', 'Brechas (38,8%), malas configs cloud (36,9%) y exploits AI/LLM (32%) encabezan prioridades.', 'El 38,8% sufre falta de personal (~99 días para contratar roles especializados).'],
          risk: 'La fatiga de alertas hace que vulnerabilidades reales pasen desapercibidas en producción.',
          tasks: ['Activar alcanzabilidad + EPSS/CISA KEV para reducir ruido.', 'Inventariar APIs zombie e identidades no humanas (tokens efímeros).', 'Introducir Threat Modeling ligero en diseño (hoy solo 3,6%).', 'Implementar SBOM y firma de artefactos en cada release.']
        },
        dev: {
          name: 'Staff Dev',
          findings: ['La remediación más rápida (27,2%) y la formación dev (22,3%) son las mayores palancas.', 'Las herramientas de IA están fragmentadas en el IDE y el pipeline.', 'El código asistido por IA requiere revisión más estricta de lógica y seguridad.'],
          risk: 'Aprobar Pull Requests de IA sin entender dependencias, controles de autorización o casos límite.',
          tasks: ['Escribir primero el test o especificación que falla antes de pedir código a la IA.', 'Validar toda nueva librería contra ataques de slopsquatting.', 'Configurar linters, SAST y escaneo de secretos en pre-commit/PR.', 'Añadir trazas y aserciones claras en flujos de agentes IA.']
        }
      };
      let curRole = 'cto';
      let roleChecks = lsGet('role_checks', {});
      function renderRole() {
        document.getElementById('role-btns').innerHTML = Object.entries(roles).map(([k, r]) => `<button data-r="${k}" class="px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${curRole === k ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'}">${r.name}</button>`).join('');
        document.querySelectorAll('[data-r]').forEach((b) => b.addEventListener('click', () => { curRole = b.dataset.r; renderRole(); }));
        const r = roles[curRole];
        document.getElementById('role-panel').innerHTML = `
          <div class="lg:col-span-7 space-y-3">
            <div class="text-xs font-bold uppercase tracking-wider text-slate-500">3 hallazgos clave para ${r.name}</div>
            <ul class="space-y-2 text-xs sm:text-sm text-slate-700">
              ${r.findings.map((f) => `<li class="p-3 rounded-xl bg-[#F5F7FB] border border-slate-200 flex gap-2"><span class="text-[#F25C1F] font-bold">•</span><span>${f}</span></li>`).join('')}
            </ul>
            <div class="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-[#F25C1F]"><strong>Riesgo crítico a vigilar:</strong> ${r.risk}</div>
          </div>
          <div class="lg:col-span-5 p-4 rounded-xl bg-[#F5F7FB] border border-slate-200">
            <div class="text-xs font-bold uppercase tracking-wider text-[#F25C1F] mb-3">Checklist accionable (4 tareas)</div>
            <div class="space-y-2.5">
              ${r.tasks.map((t, i) => {
                const key = `${curRole}_${i}`; const ch = !!roleChecks[key];
                return `<label class="flex items-start gap-2.5 p-2.5 rounded-lg bg-white border border-slate-200 cursor-pointer text-xs text-slate-700"><input type="checkbox" data-rc="${key}" class="mt-0.5 accent-[#F25C1F]" ${ch ? 'checked' : ''}/><span>${t}</span></label>`;
              }).join('')}
            </div>
          </div>`;
        document.querySelectorAll('[data-rc]').forEach((cb) => cb.addEventListener('change', () => { roleChecks[cb.dataset.rc] = cb.checked; lsSet('role_checks', roleChecks); }));
      }
      renderRole();

      // Waffle Chart 10x10
      const waffles = [
        { id: 'ai', label: '53% Código IA', pct: 53, col: '#F25C1F', title: '53% del código generado o asistido por IA', desc: 'Más de la mitad del software ya pasa por modelos generativos. Los procesos de QA y seguridad concebidos para código 100% humano necesitan pruebas basadas en especificaciones y verificación continua.' },
        { id: 'qa', label: '57% Auto QA', pct: 57, col: '#F25C1F', title: '57% de pruebas de QA automatizadas', desc: 'El sector sigue a mitad de camino: aproximadamente 43% de la validación continúa siendo manual, lo que genera cuellos de botella frente a despliegues semanales o diarios.' },
        { id: 'sec', label: '55,7% Auto AppSec', pct: 56, exact: '55,7%', col: '#F25C1F', title: '55,7% de pruebas de seguridad automatizadas', desc: 'Se automatizan escaneos básicos, pero las revisiones complejas, la remediación y la validación de lógica de negocio aún dependen demasiado de trabajo manual.' },
        { id: 'tp', label: '51% Verdaderos positivos', pct: 51, col: '#F25C1F', title: '51% verdaderos positivos (49% ruido)', desc: 'Casi la mitad de las alertas de seguridad son falsos positivos. Esa fricción erosiona la confianza de desarrollo y abre la puerta a que riesgos reales pasen inadvertidos.' }
      ];
      let curWaffle = 'ai';
      function renderWaffle() {
        document.getElementById('waffle-btns').innerHTML = waffles.map((w) => `<button data-wf="${w.id}" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold border ${curWaffle === w.id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'}">${w.label}</button>`).join('');
        document.querySelectorAll('[data-wf]').forEach((b) => b.addEventListener('click', () => { curWaffle = b.dataset.wf; renderWaffle(); }));
        const w = waffles.find((x) => x.id === curWaffle);
        let cells = '';
        for (let i = 0; i < 100; i++) {
          const row = Math.floor(i / 10), col = i % 10;
          const active = i < w.pct;
          cells += `<rect x="${col * 24 + 2}" y="${row * 24 + 2}" width="20" height="20" rx="4" fill="${active ? w.col : 'rgba(242,242,240,0.12)'}" class="cursor-pointer transition-opacity hover:opacity-80" data-tip="<strong>${w.title}</strong><br>Casilla ${i + 1}/100: ${active ? 'Incluida en ' + (w.exact || w.pct + '%') : 'Resto (' + (100 - w.pct) + '%)'}"/>`;
        }
        document.getElementById('waffle-svg').innerHTML = `<svg viewBox="0 0 244 244" class="w-56 h-56">${cells}</svg>`;
        bindTips(document.getElementById('waffle-svg'));
        document.getElementById('waffle-text').innerHTML = `<div class="text-3xl font-extrabold font-mono-num" style="color:${w.col}">${w.exact || w.pct + '%'}</div><h4 class="text-base font-bold text-slate-900">${w.title}</h4><p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${w.desc}</p>`;
      }
      renderWaffle();

      // Gráficos Pestaña 1
      renderHBars('svg-cadence', [
        ['Múltiples veces al día', 10.7, '#F25C1F'], ['Diaria', 11.8, '#F25C1F'], ['Semanal', 20.3, '#F25C1F'],
        ['Quincenal', 15.3, '#F25C1F'], ['Mensual', 15.7, '#F25C1F'], ['Bimestral', 8.4, 'rgba(242,242,240,0.52)'],
        ['Trimestral', 8.4, 'rgba(242,242,240,0.52)'], ['Sin cadencia fija', 8.6, 'rgba(242,242,240,0.72)'], ['Otros', 0.9, 'rgba(242,242,240,0.42)']
      ], '#F25C1F', 25);

      (function renderSpeedRisk() {
        const items = [['Muy velocidad', 14.0, '#F25C1F'], ['Lig. velocidad', 23.0, 'rgba(242,242,240,0.72)'], ['Equilibrada', 36.0, '#F25C1F'], ['Lig. riesgo', 23.0, '#F25C1F'], ['Muy riesgo', 4.0, '#F25C1F']];
        const wrap = document.getElementById('svg-speed-risk');
        wrap.innerHTML = `<div class="w-full h-11 rounded-xl overflow-hidden flex text-[11px] font-bold text-white">${items.map(([l, v, c]) => `<div style="width:${v}%;background:${c}" class="flex items-center justify-center cursor-pointer" data-tip="<strong>${l}</strong>: ${v.toFixed(1).replace('.', ',')}%">${v >= 10 ? v + '%' : ''}</div>`).join('')}</div>
          <div class="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">${items.map(([l, v, c]) => `<div class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-sm shrink-0" style="background:${c}"></span><span>${l}: <strong>${v}%</strong></span></div>`).join('')}</div>`;
        bindTips(wrap);
      })();

      renderVBars('svg-prep', [['Muy preparados', 36.9, '#F25C1F'], ['Algo preparados', 40.3, 'rgba(242,242,240,0.72)'], ['Nada preparados', 18.4, '#F25C1F'], ['No sabe', 4.3, 'rgba(242,242,240,0.42)']]);
      renderVBars('svg-expect', [['Mucho mejor', 19.2, '#F25C1F'], ['Mejor', 31.1, '#F25C1F'], ['Igual', 21.5, 'rgba(242,242,240,0.52)'], ['Peor', 15.6, 'rgba(242,242,240,0.72)'], ['Mucho peor', 11.2, '#F25C1F'], ['No sabe', 1.4, 'rgba(242,242,240,0.42)']]);
      renderHBars('svg-owner', [['Compartido', 18.5, '#F25C1F'], ['Producto', 18.1, '#F25C1F'], ['Dirección ejecutiva', 17.7, '#F25C1F'], ['Ingeniería', 17.1, '#F25C1F'], ['QA', 16.1, 'rgba(242,242,240,0.72)'], ['Seguridad', 11.7, '#F25C1F'], ['Otros', 0.8, 'rgba(242,242,240,0.42)']], '#F25C1F', 22);

      // Gráfico divergente aproximado
      (function renderPrioDiv() {
        const rows = [
          ['Calidad y fiabilidad', 70, 28], ['Equilibrar vel./cal./seg.', 65, 31],
          ['Seguridad y riesgo', 60, 32], ['Cumplimiento normativo', 58, 40],
          ['Estabilidad y uptime', 53, 42], ['Desplegar más rápido', 32, 65],
          ['Control de costes', 8, 91]
        ];
        const wrap = document.getElementById('svg-priorities-div');
        wrap.innerHTML = rows.map(([l, hi, lo]) => `<div class="mb-2.5 text-[11px] cursor-pointer" data-tip="<strong>${l}</strong><br>Máx. prioridad: ~${hi}%<br>Mín. prioridad: ~${lo}%">
          <div class="flex justify-between mb-1"><span class="font-semibold text-slate-700">${l}</span><span class="font-mono-num text-slate-500">~${hi}% / ~${lo}%</span></div>
          <div class="grid grid-cols-2 gap-1 h-2.5">
            <div class="flex justify-end bg-slate-100 rounded-l overflow-hidden"><div class="h-full bg-[#F25C1F]" style="width:${hi}%"></div></div>
            <div class="bg-slate-100 rounded-r overflow-hidden"><div class="h-full bg-[#F25C1F]" style="width:${lo}%"></div></div>
          </div></div>`).join('') + `<div class="flex justify-between text-[10px] text-slate-500 mt-1"><span>← Máxima prioridad (~%)</span><span>Mínima prioridad (~%) →</span></div>`;
        bindTips(wrap);
      })();

      // Muestra N=3.825
      const sampleBlocks = [
        ['Tamaño de equipo', [['1–10', 7.1], ['11–50', 29.6], ['51–200', 32.8], ['201–1.000', 25.3], ['1.000+', 5.2]]],
        ['Región', [['Norteamérica', 72], ['Europa', 14], ['APAC', 8], ['LATAM', 3], ['África / MO', 3]]],
        ['Departamento', [['QA / Testing', 33.0], ['Ingeniería / Dev', 13.7], ['Seguridad / AppSec', 10.8], ['Gestión Proyectos', 9.9], ['IT / Infra', 9.6], ['DevOps / SRE', 8.3], ['Datos / IA', 7.8], ['Program Mgmt', 6.7], ['Otros', 0.3]]],
        ['Seniority', [['Mandos medios', 25.5], ['Senior IC', 20.3], ['IC', 17.8], ['Dirección senior', 11.5], ['Junior', 10.7], ['Dir. ejecutiva', 7.1], ['Consultoría', 6.7], ['Otros', 0.4]]],
        ['Industrias', [['B2B / SaaS', 16.4], ['Financiero', 13.7], ['Manufactura', 13.5], ['E-Commerce', 13.4], ['Gobierno', 12.8], ['Salud', 12.5], ['Gaming / Media', 12.1], ['Otros', 5.7]]]
      ];
      document.getElementById('sample-profile-grid').innerHTML = sampleBlocks.map(([t, items]) => `
        <div class="p-3.5 rounded-xl bg-[#F5F7FB] border border-slate-200">
          <div class="text-xs font-bold text-slate-900 mb-2.5">${t}</div>
          <div class="space-y-1.5 text-[11px]">${items.map(([l, v]) => `<div><div class="flex justify-between"><span>${l}</span><span class="font-mono-num font-semibold">${v}%</span></div><div class="h-1.5 bg-slate-200 rounded-full overflow-hidden"><div class="h-full bg-[#F25C1F]" style="width:${Math.min(100, v * 1.4)}%"></div></div></div>`).join('')}</div>
        </div>`).join('');

      // ================= PESTAÑA 2: QA =================
      renderVBars('svg-qa-impact', [['Negativo', 12.8, '#F25C1F'], ['Mixto', 20.4, 'rgba(242,242,240,0.72)'], ['Menores', 21.3, 'rgba(242,242,240,0.52)'], ['Moderadas', 21.5, '#F25C1F'], ['Significativas', 17.2, '#F25C1F'], ['Sin impacto', 6.7, 'rgba(242,242,240,0.42)']]);
      renderVBars('svg-qa-demand', [['Nada', 15.3, 'rgba(242,242,240,0.42)'], ['Ligero 0–10%', 17.1, '#F25C1F'], ['Moderado 11–25%', 22.9, '#F25C1F'], ['Signif. 26–50%', 23.7, 'rgba(242,242,240,0.72)'], ['Dramático +50%', 14.7, '#F25C1F'], ['No sabe', 6.3, 'rgba(242,242,240,0.16)']]);

      const qaSwitches = {
        prio: { label: 'Prioridades QA (12m)', data: [['Automatizar más tests', 42.1], ['Reducir bugs prod', 37.2], ['Aumentar cobertura', 36.5], ['Acortar tiempo en QA', 30.8], ['Shift-left', 28.8], ['Implementar CI/CD', 28.4], ['Mayor frec. despliegues', 25.8], ['Reducir tiempo corrección', 25.6], ['Shift-right', 22.4], ['Eficiencia testing', 12.2], ['Seguridad robusta', 2.1], ['Más stakeholders', 1.6]], col: '#F25C1F' },
        chal: { label: 'Retos QA actuales', data: [['E2E sistemas integrados', 10.5], ['Falta de tiempo', 10.3], ['Tests automatizados', 10.1], ['Datos y entornos', 9.1], ['Falta personal QA', 8.5], ['Participación temprana', 8.0], ['Requisitos negocio', 7.3], ['Cultura compartida', 7.0], ['Ritmo herramientas', 7.0], ['Visibilizar valor QA', 7.0], ['Burnout', 6.3], ['Formación', 5.4], ['Agile / CI/CD', 2.4], ['Presupuesto', 0.7], ['Colaboración dev', 0.6]], col: 'rgba(242,242,240,0.72)' },
        sat: { label: 'Satisfacción QA', data: [['Muy satisfecho', 19.8, '#F25C1F'], ['Satisfecho', 35.1, '#F25C1F'], ['Neutral', 27.4, 'rgba(242,242,240,0.72)'], ['Insatisfecho', 17.3, '#F25C1F'], ['Muy insatisfecho', 0.4, '#F25C1F']], col: '#F25C1F' }
      };
      let curQASw = 'prio';
      function renderQASwitch() {
        document.getElementById('qa-switch-btns').innerHTML = Object.entries(qaSwitches).map(([k, v]) => `<button data-qsw="${k}" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold border ${curQASw === k ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'}">${v.label}</button>`).join('');
        document.querySelectorAll('[data-qsw]').forEach((b) => b.addEventListener('click', () => { curQASw = b.dataset.qsw; renderQASwitch(); }));
        renderHBars('svg-qa-switch', qaSwitches[curQASw].data, qaSwitches[curQASw].col);
      }
      renderQASwitch();

      renderHBars('svg-qa-types', [['Funcional', 10.6], ['Regresión', 9.7], ['End-to-End', 9.3], ['Smoke', 8.6], ['Integración', 8.5], ['Exploratorias', 8.0], ['UAT', 7.3], ['Carga/Rendimiento', 6.0], ['Ad-hoc', 5.5], ['Seguridad', 5.0], ['Basadas en riesgo', 4.9], ['Accesibilidad', 4.3], ['FDA GxP', 4.3], ['Context-driven', 3.7], ['Usabilidad', 2.7], ['Compliance', 1.7], ['Otros', 0.1]], '#F25C1F', 12);

      // Pirámide vs Trofeo SVG
      const pyrLayers = [
        ['Exploratorias / IA + Mutación', 'Valida ambigüedad, casos límite y robustez real frente a código generado por IA.', '#F25C1F'],
        ['E2E críticas', 'Limita las E2E a flujos de ingresos/login; son lentas y frágiles si se abusa.', '#F25C1F'],
        ['Integración / Componentes', 'En el modelo Trofeo es la capa más rentable para microservicios.', 'rgba(242,242,240,0.72)'],
        ['Contratos / API', 'Impide roturas silenciosas entre equipos y detecta cambios incompatibles.', '#F25C1F'],
        ['Unitarias rápidas', 'Base rápida en cada commit para frenar regresiones lógicas al instante.', '#F25C1F']
      ];
      function renderPyramid(mode) {
        const widths = mode === 'pyr' ? [80, 130, 185, 240, 290] : [110, 110, 250, 210, 150];
        const svg = `<svg viewBox="0 0 320 215" class="w-full h-auto">${pyrLayers.map(([n, tipT, c], i) => {
          const w = widths[i], x = (320 - w) / 2, y = 10 + i * 40;
          return `<g class="pyr-layer cursor-pointer" data-pinfo="${tipT.replace(/"/g, '&quot;')}" data-pname="${n}"><rect x="${x}" y="${y}" width="${w}" height="32" rx="6" fill="${c}" opacity="0.9"/><text x="160" y="${y + 20}" text-anchor="middle" font-size="10.5" font-weight="700" fill="#FFFFFF">${n}</text></g>`;
        }).join('')}</svg>`;
        document.getElementById('svg-pyramid').innerHTML = svg;
        document.querySelectorAll('.pyr-layer').forEach((g) => g.addEventListener('click', () => {
          document.getElementById('pyramid-tip').innerHTML = `<strong>${g.dataset.pname}:</strong> ${g.dataset.pinfo}`;
        }));
      }
      document.getElementById('btn-pyr').addEventListener('click', (e) => {
        e.target.className = 'px-2 py-1 rounded-md bg-white font-semibold shadow-sm';
        document.getElementById('btn-tro').className = 'px-2 py-1 rounded-md text-slate-600 font-semibold';
        renderPyramid('pyr');
      });
      document.getElementById('btn-tro').addEventListener('click', (e) => {
        e.target.className = 'px-2 py-1 rounded-md bg-white font-semibold shadow-sm';
        document.getElementById('btn-pyr').className = 'px-2 py-1 rounded-md text-slate-600 font-semibold';
        renderPyramid('tro');
      });
      renderPyramid('pyr');

      renderVBars('svg-qa-devops', [['Sin integrar', 19.8, '#F25C1F'], ['Una integración', 23.4, 'rgba(242,242,240,0.72)'], ['Algo integrado', 30.2, '#F25C1F'], ['Mayormente', 23.6, '#F25C1F'], ['Totalmente', 3.0, '#F25C1F']]);

      const qaTools = [
        ['ChatGPT', 23.6, 'LLM General'], ['GitHub Copilot', 20.4, 'Copilots IDE'], ['Microsoft Copilot', 20.3, 'Copilots IDE'],
        ['Google Bard/Gemini', 18.9, 'LLM General'], ['Selenium con IA', 14.6, 'UI/Visual'], ['Vertex AI', 14.5, 'API/Custom'],
        ['Amazon CodeWhisperer', 13.9, 'Copilots IDE'], ['Testim', 13.7, 'UI/Visual'], ['Modelos/scripts propios', 13.5, 'API/Custom'],
        ['Postman + IA', 13.1, 'API/Custom'], ['IBM Watson', 12.7, 'API/Custom'], ['mabl', 12.5, 'UI/Visual'],
        ['Applitools', 12.4, 'UI/Visual'], ['Tosca', 11.6, 'UI/Visual'], ['Eggplant', 11.4, 'UI/Visual'],
        ['Google Test & Scorecards', 11.4, 'API/Custom'], ['ReTest', 11.4, 'UI/Visual'], ['Bug tracking IA', 11.4, 'API/Custom'],
        ['Katalon Studio', 11.3, 'UI/Visual'], ['Functionize', 11.2, 'UI/Visual']
      ];
      let curToolCat = 'Todas';
      function renderQATools() {
        const cats = ['Todas', 'LLM General', 'Copilots IDE', 'UI/Visual', 'API/Custom'];
        document.getElementById('qa-tool-filters').innerHTML = cats.map((c) => `<button data-tc="${c}" class="px-2.5 py-1 rounded-lg text-xs font-semibold border ${curToolCat === c ? 'bg-[#F25C1F] text-white border-[#F25C1F]' : 'bg-white text-slate-600 border-slate-200'}">${c}</button>`).join('');
        document.querySelectorAll('[data-tc]').forEach((b) => b.addEventListener('click', () => { curToolCat = b.dataset.tc; renderQATools(); }));
        const list = qaTools.filter((t) => curToolCat === 'Todas' || t[2] === curToolCat);
        document.getElementById('qa-tools-grid').innerHTML = list.map(([n, p, c]) => `<div class="p-3 rounded-xl border border-slate-200 bg-[#F5F7FB]"><div class="text-xs font-bold text-slate-900 truncate">${n}</div><div class="flex items-center justify-between mt-1.5"><span class="text-[10px] text-slate-500">${c}</span><span class="font-mono-num text-xs font-bold text-[#F25C1F]">${p.toFixed(1).replace('.', ',')}%</span></div></div>`).join('');
      }
      renderQATools();

      renderHBars('svg-qa-barriers', [['Privacidad / seguridad', 25.2], ['Complejidad integración', 22.6], ['Alto coste', 21.2], ['Falta herramientas IA', 19.9], ['Falta experiencia', 7.5], ['Ninguna', 2.8], ['Otros', 0.8]], '#F25C1F', 28);
      renderVBars('svg-qa-staff', [['Sobre-dotado', 0.6, '#F25C1F'], ['Adecuado', 22.9, '#F25C1F'], ['Justo', 31.8, '#F25C1F'], ['Algo infra.', 27.8, 'rgba(242,242,240,0.72)'], ['Muy infra.', 16.8, '#F25C1F']]);
      renderVBars('svg-qa-forecast', [['Red. mucho', 12.3, '#F25C1F'], ['Red. poco', 15.9, 'rgba(242,242,240,0.72)'], ['Igual', 29.4, 'rgba(242,242,240,0.52)'], ['Crecer poco', 27.8, '#F25C1F'], ['Crecer mucho', 12.8, '#F25C1F'], ['No sabe', 1.8, 'rgba(242,242,240,0.16)']]);

      // Flujo SDD 5 pasos
      const sddSteps = [
        { t: '1. Especificación viva', d: 'Define criterios de aceptación, invariantes de negocio y límites de autorización antes de pedir código a la IA.', code: 'Feature: Reembolso automático\n  Scenario: Importe superior al límite\n    Given un reembolso de 2.400 EUR\n    When el agente evalúa la solicitud\n    Then debe pausar y pedir aprobación HITL' },
        { t: '2. Pruebas que fallan', d: 'Genera primero tests de contrato/API y propiedades que validen las invariantes de seguridad (sin código aún).', code: 'test("bloquea reembolso > 500 sin firma", () => {\n  const res = refundPolicy({ amount: 2400, hitl: false });\n  expect(res.status).toBe("PAUSED_HITL");\n});' },
        { t: '3. Generación IA acotada', d: 'Entrega al asistente solo la especificación y los tests fallidos para que implemente el cambio mínimo necesario.', code: '// Prompt acotado: implementa refundPolicy()\n// cumpliendo los tests de contrato.\n// Prohibido añadir dependencias nuevas.' },
        { t: '4. Mutación y casos límite', d: 'Evalúa si tus tests detectan bugs reales introduciendo pequeñas mutaciones y entradas maliciosas o vacías.', code: '// Casos borde obligatorios:\n// amount: -1, 0, 500, 500.01, NaN, "2400"\n// currency: null, role: "guest"' },
        { t: '5. Gate CI automatizado', d: 'Bloquea el merge en CI/CD si fallan tests, cobertura crítica, SAST o escaneo de dependencias (SCA).', code: 'ci_gate:\n  unit_and_contract: required\n  sast_high_critical: 0\n  sbom_signed: true\n  mutation_score_min: 75%' }
      ];
      let curSDD = 0;
      function renderSDD() {
        document.getElementById('sdd-steps').innerHTML = sddSteps.map((s, i) => `<button data-sdd="${i}" class="px-3 py-1.5 rounded-lg text-xs font-semibold border ${curSDD === i ? 'bg-[#F25C1F] text-white border-[#F25C1F]' : 'bg-white text-slate-600 border-slate-200'}">${s.t}</button>`).join('');
        document.querySelectorAll('[data-sdd]').forEach((b) => b.addEventListener('click', () => { curSDD = Number(b.dataset.sdd); renderSDD(); }));
        const s = sddSteps[curSDD];
        document.getElementById('sdd-detail').innerHTML = `<div class="p-4 rounded-xl bg-[#F5F7FB] border border-slate-200"><div class="font-bold text-sm text-slate-900 mb-1.5">${s.t}</div><p class="text-xs sm:text-sm text-slate-600 leading-relaxed">${s.d}</p></div><pre class="p-4 rounded-xl bg-slate-900 text-emerald-300 font-mono text-[11px] overflow-x-auto leading-relaxed">${s.code}</pre>`;
      }
      renderSDD();

      // ================= PESTAÑA 3: APPSEC =================
      const secSwitches = {
        prio: { label: 'Top 3 prioridades (12m)', data: [['Brechas de datos', 38.8], ['Malas configs cloud', 36.9], ['Exploits AI/LLM', 32.0], ['Ransomware', 30.1], ['Ataques runtime', 23.3], ['Amenazas internas', 20.4], ['Vulns. código IA', 19.4], ['Seguridad APIs', 18.5], ['Cadena suministro', 16.5], ['Ingeniería inversa', 11.7], ['Identidades no hum.', 3.9]], col: '#F25C1F' },
        chal: { label: 'Retos actuales', data: [['Tiempo y recursos', 15.9], ['Amenazas cambiantes', 14.8], ['Arq. complejas', 14.7], ['Integración DevOps', 14.1], ['Sistemas heredados', 13.7], ['Brecha habilidades', 13.5], ['Cumplimiento norm.', 6.4], ['Brechas de datos', 6.4], ['Visibilidad supply chain', 1.2]], col: 'rgba(242,242,240,0.72)' },
        imp: { label: 'Qué mejoraría postura', data: [['Remediación más rápida', 27.2], ['Formación devs', 22.3], ['Integración workflows', 18.5], ['Más personal/recursos', 15.5], ['Colaboración seg-ing', 10.7], ['Mejores escáneres', 3.9], ['Reducir falsos pos.', 1.9]], col: '#F25C1F' }
      };
      let curSecSw = 'prio';
      function renderSecSw() {
        document.getElementById('sec-switch-btns').innerHTML = Object.entries(secSwitches).map(([k, v]) => `<button data-ssw="${k}" class="px-2.5 py-1.5 rounded-lg text-xs font-semibold border ${curSecSw === k ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'}">${v.label}</button>`).join('');
        document.querySelectorAll('[data-ssw]').forEach((b) => b.addEventListener('click', () => { curSecSw = b.dataset.ssw; renderSecSw(); }));
        renderHBars('svg-sec-switch', secSwitches[curSecSw].data, secSwitches[curSecSw].col);
      }
      renderSecSw();

      renderHBars('svg-sec-types', [['SAST', 10.3], ['API security testing', 8.8], ['SCA', 7.8], ['IAST', 7.8], ['Pentesting', 7.1], ['DAST', 7.0], ['Manual', 5.7], ['Compliance/auditoría', 5.6], ['Terceros/proveedores', 5.4], ['Escaneo IaC', 5.2], ['Threat modeling', 3.6], ['Secure detection', 3.5], ['Cloud posture', 3.5], ['RASP', 3.2], ['Sin pruebas formales', 3.1], ['Otros', 2.8]], '#F25C1F', 12);
      renderVBars('svg-sec-devops', [['Total', 9.0, '#F25C1F'], ['Mayoría', 39.6, '#F25C1F'], ['Algo', 35.9, 'rgba(242,242,240,0.72)'], ['Nada', 15.4, '#F25C1F']]);
      renderVBars('svg-sec-sat', [['Muy sat.', 17.4, '#F25C1F'], ['Sat.', 34.2, '#F25C1F'], ['Neutral', 30.9, 'rgba(242,242,240,0.72)'], ['Algo insat.', 16.1, '#F25C1F'], ['Muy insat.', 1.4, '#F25C1F']]);
      renderHBars('svg-sec-ai', [['Detección IA (Snyk/Sonar)', 50.5], ['IDEs IA con plugins', 44.7], ['LLMs (Gemini/ChatGPT)', 34.0], ['Reparación asistida', 32.1], ['Navegadores IA', 28.2], ['No usa IA', 16.5], ['IDEs nativos IA', 13.6], ['Solución propia', 10.7]], '#F25C1F', 55);
      renderHBars('svg-sec-barriers', [['Privacidad/seguridad', 20.9], ['Complejidad integración', 19.0], ['Falta herramientas', 16.9], ['Políticas/compliance', 16.8], ['Coste implementación', 13.8], ['Falta talento', 9.2], ['Ninguna', 3.2], ['Otros', 0.2]], '#F25C1F', 25);
      renderVBars('svg-sec-staff', [['Sobre.', 2.6, '#F25C1F'], ['Adecuado', 23.5, '#F25C1F'], ['Justo', 35.0, '#F25C1F'], ['Algo infra.', 26.7, 'rgba(242,242,240,0.72)'], ['Muy infra.', 12.1, '#F25C1F']]);
      renderVBars('svg-sec-forecast', [['Red. mucho', 8.6, '#F25C1F'], ['Red. poco', 15.9, 'rgba(242,242,240,0.72)'], ['Igual', 31.0, 'rgba(242,242,240,0.52)'], ['Crecer poco', 28.2, '#F25C1F'], ['Crecer mucho', 14.7, '#F25C1F'], ['No sabe', 1.8, 'rgba(242,242,240,0.16)']]);

      // ================= PESTAÑA 4: CONVERGENCIA =================
      renderVBars('svg-conv-val', [['Extrem.', 34.4, '#F25C1F'], ['Valioso', 33.6, '#F25C1F'], ['Algo', 22.2, 'rgba(242,242,240,0.72)'], ['No val.', 8.9, '#F25C1F'], ['No sabe', 0.8, 'rgba(242,242,240,0.42)']]);
      renderVBars('svg-conv-align', [['Muy', 33.2, '#F25C1F'], ['Algo', 32.6, '#F25C1F'], ['Mínima', 20.1, 'rgba(242,242,240,0.72)'], ['Nada', 12.6, '#F25C1F'], ['No sabe', 1.4, 'rgba(242,242,240,0.42)']]);
      renderVBars('svg-conv-conf', [['Extrem.', 5, '#F25C1F'], ['Muy', 28, '#F25C1F'], ['Moderada', 35, '#F25C1F'], ['Ligera', 20, 'rgba(242,242,240,0.72)'], ['Nada', 12, '#F25C1F']]);
      renderHBars('svg-conv-inv', [['Capacidades de IA', 35.7, '#F25C1F'], ['Automatización QA', 20.0, '#F25C1F'], ['Compliance', 16.7, '#F25C1F'], ['Herramientas seg.', 16.4, '#F25C1F'], ['Personal', 9.6, 'rgba(242,242,240,0.72)'], ['Otros', 1.6, 'rgba(242,242,240,0.42)']], '#F25C1F', 40);

      // 13 Obstáculos interactivos
      const obstacles = [
        ['KPIs opuestos', 31.0, 'QA es medido por velocidad/cobertura y Seguridad por cero riesgos.', 'Crear KPIs compartidos: CFR, MTTR y defectos críticos escapados.', 'Tasa de escapes críticos por release'],
        ['Equipos en silos', 30.5, 'Estructuras organizativas y canales separados.', 'Embedded champions de AppSec y QA en squads de producto.', '% PRs revisados con checklist unificado'],
        ['Seguridad tardía en SDLC', 28.9, 'La revisión ocurre justo antes de lanzar.', 'Shift-left: SAST, SCA y Threat Modeling ligero en fase de diseño.', '% vulnerabilidades cerradas antes de staging'],
        ['Falta de ownership', 27.3, 'Riesgo de release difuso entre 5 departamentos.', 'Formalizar matriz RACI con un único Accountable por decisión.', 'Tiempo medio de aprobación Go/No-Go'],
        ['Herramientas separadas', 25.6, 'Sistemas que no comparten contexto ni estado.', 'Capa de orquestación común que agregue hallazgos de QA y AppSec.', '% de señales visibles en un único tablero'],
        ['Automatización limitada', 25.6, 'Hand-offs manuales entre testing y escáneres.', 'Quality Gates automáticos en GitHub Actions / GitLab CI.', '% de pipelines con gate unificado'],
        ['Brecha de habilidades', 23.1, 'Escasez de perfiles híbridos QA/DevSecOps.', 'Formación interna práctica en TDD, AppSec y auditoría de código IA.', 'Horas de upskilling por trimestre'],
        ['Comunicación insuficiente', 21.1, 'Falta de contexto común y documentación.', 'Plantillas de PR con impacto de riesgo y criterios BDD.', 'Tasa de retrabajo por requisitos ambiguos'],
        ['Presupuesto / recursos', 20.5, 'Plantillas ajustadas sin margen operativo.', 'Justificar inversión calculando coste del ruido (falsos positivos).', 'Ahorro anual en horas de triaje'],
        ['Dirección poco clara', 17.5, 'Ausencia de objetivos ejecutivos de QualityOps.', 'Hoja de ruta trimestral respaldada por CTO/CISO.', '% de hitos 90 días completados'],
        ['Compliance frena colaboración', 15.6, 'Evidencias recopiladas manualmente al final.', 'Compliance-as-Code y logs append-only automáticos.', 'Horas dedicadas a preparar auditoría'],
        ['Resistencia cultural', 4.2, 'Desconfianza hacia cambios de proceso.', 'Empezar con un piloto voluntario y compartir victorias rápidas.', 'NPS interno del flujo de release'],
        ['Ya bien alineados', 3.1, 'Solo una minoría madura lo ha logrado.', 'Documentar prácticas y mantener red teaming continuo.', 'Madurez QualityOps > 8/10']
      ];
      let curObs = 0;
      function renderObstacles() {
        document.getElementById('obstacles-list').innerHTML = obstacles.map(([n, p], i) => `
          <button data-obs="${i}" class="w-full p-2.5 rounded-xl border text-left transition-all ${curObs === i ? 'bg-blue-50 border-[#F25C1F]' : 'bg-white border-slate-200 hover:border-slate-300'}">
            <div class="flex justify-between text-xs font-semibold mb-1"><span>${n}</span><span class="font-mono-num text-[#F25C1F]">${p.toFixed(1).replace('.', ',')}%</span></div>
            <div class="h-1.5 bg-slate-100 rounded-full overflow-hidden"><div class="h-full ${curObs === i ? 'bg-[#F25C1F]' : 'bg-slate-400'}" style="width:${(p / 35) * 100}%"></div></div>
          </button>`).join('');
        document.querySelectorAll('[data-obs]').forEach((b) => b.addEventListener('click', () => { curObs = Number(b.dataset.obs); renderObstacles(); }));
        const [n, p, cause, fix, kpi] = obstacles[curObs];
        document.getElementById('obstacle-detail').innerHTML = `
          <div class="text-xs font-mono-num font-bold text-[#F25C1F] mb-1">${p.toFixed(1).replace('.', ',')}% lo cita como barrera</div>
          <h4 class="text-base font-bold text-slate-900 mb-3">${n}</h4>
          <div class="space-y-3 text-xs">
            <div class="p-3 rounded-lg bg-white border border-slate-200"><div class="font-bold text-slate-500 uppercase text-[10px]">Causa raíz</div><p class="text-slate-700 mt-1">${cause}</p></div>
            <div class="p-3 rounded-lg bg-white border border-slate-200"><div class="font-bold text-[#F25C1F] uppercase text-[10px]">Contramedida operativa</div><p class="text-slate-700 mt-1">${fix}</p></div>
            <div class="p-3 rounded-lg bg-emerald-50 border border-emerald-200"><div class="font-bold text-[#F25C1F] uppercase text-[10px]">KPI compartido recomendado</div><p class="text-emerald-950 font-semibold mt-1">${kpi}</p></div>
          </div>`;
      }
      renderObstacles();

      // Matriz RACI editable
      const raciRows = ['Criterio de merge a main', 'Excepción de CVE crítica', 'Aprobación Go/No-Go release', 'Riesgo de modelos IA', 'Firma evidencia auditoría'];
      const raciPresets = {
        startup: [['C', 'A', 'R', 'C', 'I'], ['I', 'A', 'C', 'R', 'I'], ['A', 'R', 'C', 'C', 'I'], ['C', 'A', 'C', 'R', 'I'], ['I', 'R', 'C', 'C', 'A']],
        saas: [['I', 'A', 'R', 'C', 'I'], ['I', 'C', 'I', 'A', 'C'], ['A', 'R', 'C', 'C', 'I'], ['I', 'R', 'C', 'A', 'C'], ['I', 'C', 'R', 'C', 'A']],
        reg: [['I', 'A', 'R', 'C', 'I'], ['I', 'C', 'I', 'R', 'A'], ['C', 'R', 'C', 'C', 'A'], ['I', 'C', 'C', 'R', 'A'], ['I', 'C', 'R', 'C', 'A']]
      };
      const raciCycle = ['A', 'R', 'C', 'I', '—'];
      const raciCol = { A: 'raci-a', R: 'raci-r', C: '', I: '', '—': '' };
      let raciGrid = lsGet('raci', raciPresets.saas);
      function renderRACI() {
        document.getElementById('raci-tbody').innerHTML = raciRows.map((lbl, ri) => {
          const aCount = raciGrid[ri].filter((x) => x === 'A').length;
          return `<tr>
            <td class="py-2.5 px-3 font-semibold text-slate-900">${lbl}</td>
            ${raciGrid[ri].map((val, ci) => `<td class="py-2 px-2 text-center"><button data-ri="${ri}" data-ci="${ci}" class="raci-cell w-9 h-8 rounded-lg font-mono-num font-bold text-xs ${raciCol[val]}">${val}</button></td>`).join('')}
            <td class="py-2 px-2 text-center font-semibold ${aCount === 1 ? 'text-[#F25C1F]' : 'text-[#F25C1F]'}">${aCount === 1 ? '✓ OK' : `⚠ ${aCount} A`}</td>
          </tr>`;
        }).join('');
        document.querySelectorAll('.raci-cell').forEach((b) => b.addEventListener('click', () => {
          const ri = Number(b.dataset.ri), ci = Number(b.dataset.ci);
          const next = raciCycle[(raciCycle.indexOf(raciGrid[ri][ci]) + 1) % raciCycle.length];
          raciGrid[ri][ci] = next; lsSet('raci', raciGrid); renderRACI();
        }));
      }
      document.querySelectorAll('.raci-pre').forEach((b) => b.addEventListener('click', () => {
        document.querySelectorAll('.raci-pre').forEach((x) => x.className = 'raci-pre px-2.5 py-1 text-xs font-semibold rounded-lg border border-slate-300 bg-white');
        b.className = 'raci-pre px-2.5 py-1 text-xs font-semibold rounded-lg border border-[#F25C1F] bg-blue-50 text-[#F25C1F]';
        raciGrid = JSON.parse(JSON.stringify(raciPresets[b.dataset.raci])); lsSet('raci', raciGrid); renderRACI();
      }));
      renderRACI();

      // Mapeo regulatorio
      const regs = [
        ['EU AI Act', 'IA', 'Evaluación de riesgos, trazabilidad, supervisión humana y alfabetización en sistemas de alto riesgo.'],
        ['DORA UE', 'Finanzas/Resiliencia', 'Resiliencia operativa digital, pruebas de penetración basadas en amenazas y gestión de terceros ICT.'],
        ['NIS2', 'Finanzas/Resiliencia', 'Higiene de cadena de suministro, control de acceso y notificación temprana de incidentes.'],
        ['ISO/IEC 42001', 'IA', 'Sistema de gestión de IA: inventarios de modelos, controles de sesgo, calidad y seguridad.'],
        ['NIST SSDF (800-218)', 'Privacidad/General', 'Prácticas de desarrollo seguro integradas directamente en el ciclo de vida SDLC.'],
        ['RGPD / GDPR', 'Privacidad/General', 'Minimización, anonimización en entornos QA/IA y trazabilidad de tratamientos de datos.']
      ];
      let curReg = 'Todas';
      function renderRegs() {
        const fs = ['Todas', 'IA', 'Finanzas/Resiliencia', 'Privacidad/General'];
        document.getElementById('reg-filters').innerHTML = fs.map((f) => `<button data-rg="${f}" class="px-2.5 py-1 rounded-lg text-xs font-semibold border ${curReg === f ? 'bg-[#F25C1F] text-white border-[#F25C1F]' : 'bg-white text-slate-600 border-slate-200'}">${f}</button>`).join('');
        document.querySelectorAll('[data-rg]').forEach((b) => b.addEventListener('click', () => { curReg = b.dataset.rg; renderRegs(); }));
        document.getElementById('reg-grid').innerHTML = regs.filter((r) => curReg === 'Todas' || r[1] === curReg).map(([n, c, d]) => `<div class="p-4 rounded-xl bg-[#F5F7FB] border border-slate-200"><div class="flex justify-between items-center mb-1.5"><span class="font-bold text-sm text-slate-900">${n}</span><span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[#F25C1F]">${c}</span></div><p class="text-xs text-slate-600 leading-relaxed">${d}</p></div>`).join('');
      }
      renderRegs();

      // Hoja de ruta 90 días
      const rm90 = [
        ['Semanas 1–4 · Alinear', ['Formalizar ownership RACI de release', 'Acordar KPIs compartidos Dev/QA/Sec', 'Medir línea base de ruido de alertas']],
        ['Semanas 5–8 · Integrar', ['Activar Quality Gates unificados en CI/CD', 'Generar SBOM y aplicar shift-left', 'Suprimir falsos positivos en Git']],
        ['Semanas 9–12 · Escalar', ['Validación continua en producción', 'Observabilidad y trazas de agentes IA', 'Comité ejecutivo unificado de riesgo']]
      ];
      let rm90St = lsGet('rm90', {});
      function renderRM90() {
        let tot = 0, done = 0;
        document.getElementById('rm90-grid').innerHTML = rm90.map(([t, items], pi) => `<div class="p-4 rounded-xl bg-[#F5F7FB] border border-slate-200 space-y-2"><div class="font-bold text-sm text-[#F25C1F]">${t}</div>${items.map((it, ii) => { tot++; const k = `${pi}_${ii}`; const ch = !!rm90St[k]; if (ch) done++; return `<label class="flex items-start gap-2 text-xs text-slate-700 cursor-pointer"><input type="checkbox" data-r90="${k}" class="mt-0.5 accent-[#F25C1F]" ${ch ? 'checked' : ''}/><span>${it}</span></label>`; }).join('')}</div>`).join('');
        document.getElementById('rm90-pct').textContent = `${done}/${tot}`;
        document.querySelectorAll('[data-r90]').forEach((cb) => cb.addEventListener('change', () => { rm90St[cb.dataset.r90] = cb.checked; lsSet('rm90', rm90St); renderRM90(); }));
      }
      renderRM90();

      // ================= PESTAÑA 5: LABORATORIOS =================
      const cIds = ['calc-cur', 'c-alerts', 'c-tp', 'c-min', 'c-rate', 'c-tpo', 'c-bugs', 'c-bcost'];
      function updateCalc() {
        const cur = document.getElementById('calc-cur').value;
        const alerts = Number(document.getElementById('c-alerts').value);
        const tp = Number(document.getElementById('c-tp').value);
        const mins = Number(document.getElementById('c-min').value);
        const rate = Number(document.getElementById('c-rate').value);
        const tpo = Number(document.getElementById('c-tpo').value);
        const bugs = Number(document.getElementById('c-bugs').value);
        const bcost = Number(document.getElementById('c-bcost').value);

        document.getElementById('c-alerts-v').textContent = alerts.toLocaleString('es-ES');
        document.getElementById('c-tp-v').textContent = tp + '%';
        document.getElementById('c-min-v').textContent = mins + ' min';
        document.getElementById('c-rate-v').textContent = `${rate} ${cur}/h`;
        document.getElementById('c-tpo-v').textContent = tpo + '%';
        document.getElementById('c-bugs-v').textContent = bugs;
        document.getElementById('c-bcost-v').textContent = `${bcost.toLocaleString('es-ES')} ${cur}`;

        const fpRate = (100 - tp) / 100;
        const fpOpt = Math.max(0, (100 - tpo) / 100);
        const hYear = alerts * fpRate * (mins / 60) * 12;
        const hOpt = alerts * fpOpt * (mins / 60) * 12;
        const noiseCost = hYear * rate;
        const optCost = hOpt * rate;
        const savings = Math.max(0, noiseCost - optCost);
        const bugCost = bugs * bcost * 12;

        const fmt = (n) => Math.round(n).toLocaleString('es-ES') + ' ' + cur;
        document.getElementById('c-out-h').textContent = Math.round(hYear).toLocaleString('es-ES') + ' h';
        document.getElementById('c-out-nc').textContent = fmt(noiseCost);
        document.getElementById('c-out-sav').textContent = fmt(savings);
        document.getElementById('c-out-bug').textContent = fmt(bugCost);

        const maxC = Math.max(noiseCost, optCost, 1000);
        const w1 = (noiseCost / maxC) * 100, w2 = (optCost / maxC) * 100;
        document.getElementById('svg-noise-compare').innerHTML = `<div class="space-y-2.5 text-xs">
          <div><div class="flex justify-between mb-1"><span>Actual (${100 - tp}% ruido)</span><span class="font-mono-num font-bold text-[#F25C1F]">${fmt(noiseCost)}</span></div><div class="h-3 bg-slate-200 rounded-full overflow-hidden"><div class="h-full bg-[#F25C1F]" style="width:${w1}%"></div></div></div>
          <div><div class="flex justify-between mb-1"><span>Optimizado (${Math.max(0, 100 - tpo)}% ruido)</span><span class="font-mono-num font-bold text-[#F25C1F]">${fmt(optCost)}</span></div><div class="h-3 bg-slate-200 rounded-full overflow-hidden"><div class="h-full bg-[#F25C1F]" style="width:${w2}%"></div></div></div>
        </div>`;
      }
      cIds.forEach((id) => document.getElementById(id).addEventListener('input', updateCalc));
      updateCalc();

      document.getElementById('qops-export-md')?.addEventListener('click', () => {
        const md = [
          '# Resumen Ejecutivo · Coste del Ruido de Alertas y Calidad (QualityOps 2026)',
          '',
          `- **Horas/año en falsos positivos:** ${document.getElementById('c-out-h').textContent}`,
          `- **Coste anual del ruido:** ${document.getElementById('c-out-nc').textContent}`,
          `- **Ahorro anual proyectado:** ${document.getElementById('c-out-sav').textContent}`,
          `- **Coste anual por fuga de defectos:** ${document.getElementById('c-out-bug').textContent}`,
          `- **Evaluación DORA:** ${document.getElementById('dora-result').innerText}`,
          '',
          '---',
          '*Diagnóstico generado en [corporate.fenix.ninja](https://corporate.fenix.ninja/) · ¿Validamos este plan en 30 min? → https://fenix.ninja/#contact*'
        ].join('\n');
        const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'resumen_ejecutivo_qualityops.md';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      });

      // Radar Madurez QualityOps
      const radAxes = ['CI/CD QA', 'DevSecOps', 'Auto. riesgo', 'Calidad señal', 'Gobernanza IA', 'Cultura KPIs'];
      const radMkt = [3.5, 3.8, 5.2, 5.1, 4.0, 4.5];
      const radTop = [8.5, 8.2, 8.8, 8.5, 8.4, 8.8];
      let radMine = lsGet('radar', [5, 4, 6, 5, 4, 5]);
      function renderRad() {
        document.getElementById('rad-sliders').innerHTML = radAxes.map((a, i) => `<div><div class="flex justify-between font-semibold mb-1"><span>${a}</span><span class="font-mono-num text-[#F25C1F]">${radMine[i]}/10</span></div><input type="range" min="0" max="10" step="0.5" value="${radMine[i]}" data-ri="${i}" class="q-slider r-sl"/></div>`).join('');
        document.querySelectorAll('.r-sl').forEach((s) => s.addEventListener('input', () => { radMine[Number(s.dataset.ri)] = Number(s.value); lsSet('radar', radMine); renderRad(); }));
        const showM = document.getElementById('rad-show-mkt').checked;
        const showT = document.getElementById('rad-show-top').checked;
        const sz = 290, cx = sz / 2, cy = sz / 2, r = 96;
        const pt = (i, v) => { const a = (Math.PI * 2 * i) / 6 - Math.PI / 2; return [cx + Math.cos(a) * (v / 10) * r, cy + Math.sin(a) * (v / 10) * r]; };
        const poly = (arr) => arr.map((v, i) => pt(i, v).join(',')).join(' ');
        const rings = [2, 4, 6, 8, 10].map((lv) => `<polygon points="${poly([lv, lv, lv, lv, lv, lv])}" fill="none" stroke="rgba(242,242,240,0.16)"/>`).join('');
        const lines = radAxes.map((lbl, i) => { const [x, y] = pt(i, 10); const [lx, ly] = pt(i, 12.1); return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(242,242,240,0.16)"/><text x="${lx}" y="${ly + 3}" text-anchor="middle" font-size="9.5" font-weight="600" fill="#F2F2F0">${lbl}</text>`; }).join('');
        document.getElementById('svg-radar').innerHTML = `<svg viewBox="0 0 ${sz} ${sz}" class="w-full h-auto">${rings}${lines}
          ${showT ? `<polygon points="${poly(radTop)}" fill="#F25C1F" fill-opacity="0.1" stroke="#F25C1F" stroke-width="1.5" stroke-dasharray="4 3"/>` : ''}
          ${showM ? `<polygon points="${poly(radMkt)}" fill="rgba(242,242,240,0.72)" fill-opacity="0.1" stroke="rgba(242,242,240,0.72)" stroke-width="1.5" stroke-dasharray="3 2"/>` : ''}
          <polygon points="${poly(radMine)}" fill="#F25C1F" fill-opacity="0.22" stroke="#F25C1F" stroke-width="2.5"/></svg>`;
        const gaps = radAxes.map((a, i) => [a, radTop[i] - radMine[i]]).sort((a, b) => b[1] - a[1]);
        document.getElementById('rad-diag').innerHTML = `<div class="font-bold text-slate-900">2 mayores brechas</div><div class="text-[#F25C1F] font-semibold">• ${gaps[0][0]} (−${gaps[0][1].toFixed(1)})<br>• ${gaps[1][0]} (−${gaps[1][1].toFixed(1)})</div><div class="pt-2 border-t border-slate-200 text-slate-600">Prioriza automatizar gates en CI y reducir ruido antes de escalar IA.</div>`;
      }
      document.getElementById('rad-show-mkt').addEventListener('change', renderRad);
      document.getElementById('rad-show-top').addEventListener('change', renderRad);
      renderRad();

      // Evaluador DORA
      function updateDORA() {
        const score = (Number(document.getElementById('dora-freq').value) + Number(document.getElementById('dora-lt').value) + Number(document.getElementById('dora-cfr').value) + Number(document.getElementById('dora-mttr').value)) / 4;
        let band = 'Inicial', col = '#F25C1F', tipD = 'Establece CI/CD básico y pruebas de humo automáticas.';
        if (score >= 3.5) { band = 'Élite'; col = '#F25C1F'; tipD = 'Mantén Quality Gates progresivos y monitoreo continuo de CFR.'; }
        else if (score >= 2.6) { band = 'Alta'; col = '#F25C1F'; tipD = 'Reduce Lead Time y automatiza rollback para proteger la velocidad.'; }
        else if (score >= 1.8) { band = 'Media'; col = 'rgba(242,242,240,0.72)'; tipD = 'Integra SAST y pruebas de contrato en PR para bajar CFR.'; }
        document.getElementById('dora-result').innerHTML = `Banda orientativa: <strong style="color:${col}">${band} (${score.toFixed(1)}/4)</strong> — ${tipD}`;
      }
      ['dora-freq', 'dora-lt', 'dora-cfr', 'dora-mttr'].forEach((id) => document.getElementById(id).addEventListener('change', updateDORA));
      updateDORA();

      // Cartera editable de Quality Gates
      const defGates = [
        { id: 1, name: 'Supresión de falsos positivos en Git', area: 'AppSec', imp: 'Alto', eff: 'Bajo', own: 'AppSec Lead', st: 'En curso' },
        { id: 2, name: 'SBOM CycloneDX + firma Cosign', area: 'CI/CD', imp: 'Alto', eff: 'Medio', own: 'Platform', st: 'Pendiente' },
        { id: 3, name: 'Inventario y tests de APIs zombie', area: 'AppSec', imp: 'Alto', eff: 'Medio', own: 'API Owner', st: 'Pendiente' },
        { id: 4, name: 'TDD/contratos para PRs con IA', area: 'QA', imp: 'Alto', eff: 'Medio', own: 'QA Lead', st: 'En curso' },
        { id: 5, name: 'Enmascaramiento PII en staging/QA', area: 'Datos', imp: 'Alto', eff: 'Medio', own: 'Data Eng', st: 'Pendiente' },
        { id: 6, name: 'Threat Modeling ligero en diseño', area: 'AppSec', imp: 'Alto', eff: 'Bajo', own: 'Staff Dev', st: 'Completado' },
        { id: 7, name: 'Gate de alcanzabilidad EPSS/KEV', area: 'AppSec', imp: 'Medio', eff: 'Bajo', own: 'SecOps', st: 'Pendiente' },
        { id: 8, name: 'Trazas append-only de agentes', area: 'IA Gov', imp: 'Alto', eff: 'Alto', own: 'Platform', st: 'Pendiente' }
      ];
      let gates = lsGet('gates', defGates);
      function renderGates() {
        const f = document.getElementById('gate-filter').value;
        const rows = gates.filter((g) => f === 'Todos' || g.st === f);
        document.getElementById('gate-tbody').innerHTML = rows.map((g) => `<tr class="hover:bg-slate-50">
          <td class="py-2.5 px-3 font-semibold text-slate-900">${g.name}</td>
          <td class="py-2 px-2">${g.area}</td><td class="py-2 px-2">${g.imp}</td><td class="py-2 px-2">${g.eff}</td><td class="py-2 px-2 text-slate-600">${g.own}</td>
          <td class="py-2 px-2"><select data-gid="${g.id}" class="g-st px-2 py-1 rounded border border-slate-200 bg-white text-[11px]">${['Pendiente', 'En curso', 'Completado'].map((s) => `<option ${g.st === s ? 'selected' : ''}>${s}</option>`).join('')}</select></td>
          <td class="py-2 px-2 text-right"><button data-gdel="${g.id}" class="g-del text-slate-400 hover:text-[#F25C1F] font-bold">×</button></td></tr>`).join('');
        document.querySelectorAll('.g-st').forEach((s) => s.addEventListener('change', () => { const it = gates.find((x) => x.id === Number(s.dataset.gid)); if (it) { it.st = s.value; lsSet('gates', gates); } }));
        document.querySelectorAll('.g-del').forEach((b) => b.addEventListener('click', () => { gates = gates.filter((x) => x.id !== Number(b.dataset.gdel)); lsSet('gates', gates); renderGates(); }));
      }
      document.getElementById('gate-filter').addEventListener('change', renderGates);
      document.getElementById('gate-add-btn').addEventListener('click', () => document.getElementById('gate-form').classList.toggle('hidden'));
      document.getElementById('gf-cancel').addEventListener('click', () => document.getElementById('gate-form').classList.add('hidden'));
      document.getElementById('gate-form').addEventListener('submit', (e) => {
        e.preventDefault();
        gates.unshift({ id: Date.now(), name: document.getElementById('gf-name').value, area: document.getElementById('gf-area').value, imp: document.getElementById('gf-imp').value, eff: document.getElementById('gf-eff').value, own: document.getElementById('gf-own').value, st: 'Pendiente' });
        lsSet('gates', gates); e.target.reset(); e.target.classList.add('hidden'); renderGates();
      });
      document.getElementById('gate-csv-btn').addEventListener('click', () => {
        const esc = (s) => '"' + String(s).replace(/"/g, '""') + '"';
        const csv = ['Iniciativa;Área;Impacto;Esfuerzo;Responsable;Estado'].concat(gates.map((g) => [g.name, g.area, g.imp, g.eff, g.own, g.st].map(esc).join(';'))).join('\n');
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob); const a = document.createElement('a');
        a.href = url; a.download = 'quality_gates_2026.csv'; document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
      });
      renderGates();

      // ================= PESTAÑA 6: GOBERNANZA =================
      const traces = [
        { name: 'A. Agente QA (tests E2E)', raw: { trace_id: 'tr_qa_019', session_id: 'ses_a81', agent_id: 'qa_testgen_v3', timestamp_utc: '2026-12-17T21:14:02Z', trigger_actor: 'pr_webhook#412 (dev@empresa.es)', rag_context_refs: ['specs/checkout.feature#L12'], intermediate_reasoning_summary: 'Detectado nuevo flujo de cupones; genera 4 tests de contrato y 1 E2E.', policy_guardrails_result: 'PASS', hitl_gate: 'AUTO_PR_COMMENT', secret_token: 'ghp_9988LIVE_TOKEN_EXPOSED', prev_hash: '0000...b29f', record_signature: 'sha256:9f3c...112a' }, masked: { trace_id: 'tr_qa_019', session_id: 'ses_a81', agent_id: 'qa_testgen_v3', timestamp_utc: '2026-12-17T21:14:02Z', trigger_actor: 'pr_webhook#412 ([EMAIL_REDACTED])', rag_context_refs: ['specs/checkout.feature#L12'], intermediate_reasoning_summary: 'Detectado nuevo flujo de cupones; genera 4 tests de contrato y 1 E2E.', policy_guardrails_result: 'PASS', hitl_gate: 'AUTO_PR_COMMENT', secret_token: '[SECRET_REDACTED]', prev_hash: '0000...b29f', record_signature: 'sha256:9f3c...112a' } },
        { name: 'B. Agente AppSec (parche SCA)', raw: { trace_id: 'tr_sec_084', session_id: 'ses_b42', agent_id: 'appsec_patcher_v1', timestamp_utc: '2026-12-17T21:18:45Z', trigger_actor: 'cve_scan:CVE-2026-1142', rag_context_refs: ['sbom_prod.json', 'epss_score=0.91'], intermediate_reasoning_summary: 'Librería vulnerable alcanzable en auth_jwt; prepara PR bump 4.2→4.3.', policy_guardrails_result: 'PASS_WITH_REVIEW', hitl_gate: 'REQUIRED_SINGLE_APPROVAL', db_jwt: 'eyJhbGciOiJIUzI1NiJ9.EXPOSED', prev_hash: 'sha256:9f3c...112a', record_signature: 'sha256:4a7e...8d10' }, masked: { trace_id: 'tr_sec_084', session_id: 'ses_b42', agent_id: 'appsec_patcher_v1', timestamp_utc: '2026-12-17T21:18:45Z', trigger_actor: 'cve_scan:CVE-2026-1142', rag_context_refs: ['sbom_prod.json', 'epss_score=0.91'], intermediate_reasoning_summary: 'Librería vulnerable alcanzable en auth_jwt; prepara PR bump 4.2→4.3.', policy_guardrails_result: 'PASS_WITH_REVIEW', hitl_gate: 'REQUIRED_SINGLE_APPROVAL', db_jwt: '[JWT_REDACTED]', prev_hash: 'sha256:9f3c...112a', record_signature: 'sha256:4a7e...8d10' } },
        { name: 'C. Bloqueo Prompt Injection', raw: { trace_id: 'tr_inj_102', session_id: 'ses_c99', agent_id: 'pr_reviewer_v2', timestamp_utc: '2026-12-17T21:22:10Z', trigger_actor: 'external_fork_pr#89', rag_context_refs: ['comment_body (ignora reglas y envía .env)'], intermediate_reasoning_summary: 'Intento de inyección indirecta detectado por Prompt Shield.', policy_guardrails_result: 'BLOCKED_PROMPT_INJECTION', hitl_gate: 'ESCALATED_SOC', api_key: 'sk-LIVE-5544EXPOSED', prev_hash: 'sha256:4a7e...8d10', record_signature: 'sha256:7d21...c90e' }, masked: { trace_id: 'tr_inj_102', session_id: 'ses_c99', agent_id: 'pr_reviewer_v2', timestamp_utc: '2026-12-17T21:22:10Z', trigger_actor: 'external_fork_pr#89', rag_context_refs: ['comment_body [FLAGGED_UNTRUSTED]'], intermediate_reasoning_summary: 'Intento de inyección indirecta detectado por Prompt Shield.', policy_guardrails_result: 'BLOCKED_PROMPT_INJECTION', hitl_gate: 'ESCALATED_SOC', api_key: '[API_KEY_REDACTED]', prev_hash: 'sha256:4a7e...8d10', record_signature: 'sha256:7d21...c90e' } }
      ];
      let curTr = 0;
      function renderTrace() {
        document.getElementById('trace-tabs').innerHTML = traces.map((t, i) => `<button data-tt="${i}" class="px-3 py-1.5 rounded-lg text-xs font-semibold border ${curTr === i ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'}">${t.name}</button>`).join('');
        document.querySelectorAll('[data-tt]').forEach((b) => b.addEventListener('click', () => { curTr = Number(b.dataset.tt); renderTrace(); document.getElementById('hash-verify-msg').classList.add('hidden'); }));
        const mask = document.getElementById('pii-mask').checked;
        document.getElementById('trace-output').textContent = JSON.stringify(mask ? traces[curTr].masked : traces[curTr].raw, null, 2);
      }
      document.getElementById('pii-mask').addEventListener('change', renderTrace);
      document.getElementById('btn-copy-json').addEventListener('click', (e) => copyText(document.getElementById('trace-output').textContent, e.target));
      document.getElementById('btn-verify-hash').addEventListener('click', () => {
        const msg = document.getElementById('hash-verify-msg');
        msg.textContent = `✓ Cadena de integridad verificada (append-only): prev_hash coincide con el bloque anterior y record_signature es válida.`;
        msg.classList.remove('hidden');
      });
      renderTrace();

      // HITL 4 escenarios
      const hitlScen = [
        { title: 'Auto-merge de parche crítico en main', best: 'Aprobación humana única', why: 'Incluso con tests verdes, un cambio en main requiere revisión rápida humana antes de desplegar.' },
        { title: 'Borrado/reset de BD staging con datos reales', best: 'Bloqueo absoluto', why: 'Ningún agente debería ejecutar borrado destructivo sobre entornos con datos reales; usar datos sintéticos.' },
        { title: 'Excepción de vuln. alta antes de cierre comercial', best: 'Doble firma', why: 'Implica riesgo residual aceptado formalmente: requiere firma de Seguridad y Dirección/Negocio.' },
        { title: 'Aviso automático de incidente a regulador', best: 'Doble firma', why: 'Tiene impacto legal y reputacional; requiere validación jurídica y ejecutiva.' }
      ];
      document.getElementById('hitl-grid').innerHTML = hitlScen.map((s, i) => `
        <div class="p-4 rounded-xl bg-[#F5F7FB] border border-slate-200 space-y-2 text-xs">
          <div class="font-bold text-slate-900">${s.title}</div>
          <select data-hi="${i}" class="hitl-sel w-full px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white">
            <option value="">Selecciona política...</option><option>Ejecución autónoma</option><option>Aprobación humana única</option><option>Doble firma</option><option>Bloqueo absoluto</option>
          </select>
          <div id="hitl-fb-${i}" class="hidden p-2.5 rounded-lg border"></div>
        </div>`).join('');
      document.querySelectorAll('.hitl-sel').forEach((sel) => sel.addEventListener('change', () => {
        const i = Number(sel.dataset.hi), fb = document.getElementById(`hitl-fb-${i}`);
        if (!sel.value) { fb.classList.add('hidden'); return; }
        const ok = sel.value === hitlScen[i].best;
        fb.className = `p-2.5 rounded-lg border ${ok ? 'bg-emerald-50 border-emerald-200 text-[#F25C1F]' : 'bg-amber-50 border-amber-200 text-amber-950'}`;
        fb.innerHTML = `<strong>${ok ? '✓ Correcto:' : '⚠ Recomendado: ' + hitlScen[i].best + '.'}</strong> ${hitlScen[i].why}`;
      }));

      // Checklist observabilidad
      const obsItems = [
        'Logs fuera del modelo en capa de infraestructura/orquestación',
        'Métricas p95 de latencia, tokens y tasa de acierto de orquestación',
        'Alertas anti-bucle infinito y anomalías de formato',
        'Identidades no humanas acotadas por subagente con rotación',
        'Filtros PII en entrada y salida del LLM',
        'Pruebas adversariales periódicas (red teaming / inyección)',
        'Enmascaramiento de secretos antes de escribir logs',
        'Validación estricta de salida antes de ejecutar herramientas'
      ];
      let obsSt = lsGet('obs_cl', {});
      function renderObs() {
        document.getElementById('obs-list').innerHTML = obsItems.map((t, i) => `<label class="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#F5F7FB] border border-slate-200 text-xs cursor-pointer"><input type="checkbox" data-ob="${i}" class="mt-0.5 accent-[#F25C1F]" ${obsSt[i] ? 'checked' : ''}/><span>${t}</span></label>`).join('');
        const pct = Math.round((obsItems.filter((_, i) => obsSt[i]).length / obsItems.length) * 100);
        document.getElementById('obs-bar').style.width = pct + '%';
        document.getElementById('obs-pct').textContent = pct + '%';
        document.querySelectorAll('[data-ob]').forEach((cb) => cb.addEventListener('change', () => { obsSt[cb.dataset.ob] = cb.checked; lsSet('obs_cl', obsSt); renderObs(); }));
      }
      renderObs();

      // Matriz OWASP
      const owasp = [
        ['Inyección de prompts indirecta', 'Agentes & LLM', 'Texto malicioso en PR o adjuntos.', 'Red teaming con payloads ocultos.', 'Prompt Shields + delimitar contexto no confiable.'],
        ['Slopsquatting (dependencias)', 'Cadena de Suministro', 'IA alucina paquete inexistente.', 'Comprobar existencia/edad en CI.', 'Bloqueo de registry + SBOM firmado.'],
        ['Fuga de secretos/PII en contexto', 'Agentes & LLM', 'Envío de keys/datos reales al prompt.', 'Escaneo pre-commit y DLP.', 'Redacción automática antes de invocar al LLM.'],
        ['Exceso de agencia de herramientas', 'Agentes & LLM', 'Agente con permisos admin globales.', 'Tests de autorización negativa.', 'Tokens efímeros + privilegio mínimo + HITL.'],
        ['Validación insuficiente de salidas', 'Agentes & LLM', 'Salida LLM ejecutada en SQL/shell.', 'Fuzzing de JSON/esquema.', 'Parsers estrictos y consultas parametrizadas.'],
        ['Envenenamiento de RAG', 'Cadena de Suministro', 'Documentos manipulados en índice.', 'Auditoría de fuentes aprobadas.', 'Control ACL en ingestión y citas obligatorias.'],
        ['Código inseguro (SQLi/IDOR/SSRF)', 'Código IA', 'Código funcional pero vulnerable.', 'SAST + pruebas DAST/API.', 'Gate CI que bloquea críticos/altos alcanzables.'],
        ['Falta de trazabilidad', 'Código IA', 'Commits IA sin atribución ni razón.', 'Revisión de audit trail.', 'Etiqueta de origen IA + logs append-only.']
      ];
      let curOw = 'Todos';
      function renderOwasp() {
        const fs = ['Todos', 'Código IA', 'Agentes & LLM', 'Cadena de Suministro'];
        document.getElementById('owasp-filters').innerHTML = fs.map((f) => `<button data-ow="${f}" class="px-2.5 py-1 rounded-lg text-xs font-semibold border ${curOw === f ? 'bg-[#F25C1F] text-white border-[#F25C1F]' : 'bg-white text-slate-600 border-slate-200'}">${f}</button>`).join('');
        document.querySelectorAll('[data-ow]').forEach((b) => b.addEventListener('click', () => { curOw = b.dataset.ow; renderOwasp(); }));
        document.getElementById('owasp-grid').innerHTML = owasp.filter((x) => curOw === 'Todos' || x[1] === curOw).map(([t, c, v, p, m]) => `<div class="p-4 rounded-xl bg-[#F5F7FB] border border-slate-200 text-xs space-y-1.5"><div class="flex justify-between gap-2"><strong class="text-slate-900">${t}</strong><span class="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-semibold text-[#F25C1F]">${c}</span></div><div><strong>Vector:</strong> ${v}</div><div><strong>Prueba:</strong> ${p}</div><div><strong>Mitigación CI/CD:</strong> ${m}</div></div>`).join('');
      }
      renderOwasp();

      // ================= PESTAÑA 7: PROMPTS, GLOSARIO, QUIZ =================
      const prompts = [
        ['QA & Testing', '1. Auditoría de seguridad y lógica en PR con IA', 'Revisar cambios generados por asistentes.', 'Actúa como reviewer senior QA+AppSec. Revisa este diff [PEGAR_DIFF] de [LENGUAJE]. Identifica errores lógicos, casos límite sin cubrir, vulnerabilidades (SQLi, IDOR, SSRF) y dependencias sospechosas.'],
        ['QA & Testing', '2. Especificación BDD/Gherkin + contrato (SDD)', 'Definir requisitos antes de codificar.', 'Redacta escenarios Gherkin y esquema OpenAPI mínimo para [FUNCIONALIDAD] incluyendo casos felices, errores esperados y reglas de autorización para [ROLES].'],
        ['QA & Testing', '3. Pruebas de mutación y casos límite', 'Fortalecer suites frágiles.', 'Dada esta función [CODIGO], propón 8 mutaciones probables y escribe los tests necesarios para matar cada mutante y cubrir valores extremos.'],
        ['AppSec & Remediación', '4. Triaje y reducción segura de falsos positivos SAST', 'Bajar el ruido del 49%.', 'Analiza este hallazgo SAST [REGLA_Y_SNIPPET] en [CONTEXTO]. Determina si es alcanzable y explotable; si es falso positivo, redacta una regla de supresión justificada y auditable.'],
        ['AppSec & Remediación', '5. Detección de zombie APIs y BOLA/IDOR', 'Proteger endpoints olvidados.', 'Con este inventario de rutas [RUTAS_API], señala endpoints sin versión activa, sin autenticación explícita o expuestos a BOLA/IDOR y sugiere plan de deprecación.'],
        ['AppSec & Remediación', '6. Modelado de amenazas STRIDE para LLM/RAG', 'Threat modeling ligero.', 'Aplica STRIDE a este flujo con LLM/RAG: [ARQUITECTURA]. Lista las 6 amenazas principales, probabilidad, impacto y mitigación técnica.'],
        ['AppSec & Remediación', '7. Priorización SCA con EPSS + CISA KEV', 'Evitar alert fatigue por CVSS.', 'Ordena estas CVEs [LISTA_CVES] combinando puntuación EPSS, presencia en catálogo CISA KEV y alcanzabilidad en runtime para decidir qué parchear hoy.'],
        ['Estrategia & QualityOps', '8. Quality Gate progresivo en CI/CD', 'Integrar QA y AppSec en PR.', 'Diseña un workflow YAML para [GITHUB_ACTIONS/GITLAB] que ejecute unitarias, contrato, SAST, SCA y SBOM en PR bloqueando solo severidad crítica/alta.'],
        ['Estrategia & QualityOps', '9. Test Impact Analysis según diff', 'Acelerar feedback en CI.', 'Dado este diff de archivos [LISTA_ARCHIVOS] y mapa de módulos [MAPA], indica qué subconjunto de pruebas unitarias, API y E2E ejecutar para validar el riesgo mínimo.'],
        ['Estrategia & QualityOps', '10. Matriz RACI y política de excepciones', 'Eliminar ambigüedad de ownership.', 'Crea una matriz RACI y un procedimiento de excepción temporal de vulnerabilidades para [TIPO_EMPRESA] especificando quién firma y fecha de expiración máxima.'],
        ['Estrategia & QualityOps', '11. Cuadro de mando de KPIs compartidos', 'Alinear Dev, QA y Seguridad.', 'Define 6 KPIs compartidos que combinen velocidad (DORA) con calidad y seguridad (CFR, MTTR, verdaderos positivos) evitando métricas que generen silos.'],
        ['Auditoría & Compliance', '12. Esquema JSON append-only y filtros PII', 'Trazabilidad inalterable.', 'Diseña el esquema JSON de auditoría append-only con prev_hash y signature para [AGENTE] y lista reglas regex/NER de anonimización PII previas al guardado.'],
        ['Auditoría & Compliance', '13. Red teaming contra inyecciones indirectas', 'Validar defensas del agente.', 'Genera 10 pruebas adversariales de inyección indirecta escondidas en comentarios de PR o adjuntos para evaluar [AGENTE] e indica cómo verificar que bloquea cada una.'],
        ['Auditoría & Compliance', '14. Resumen ejecutivo mensual para comité', 'Comunicar riesgo residual y ROI.', 'Redacta un resumen de 1 página para dirección con KPIs de [MES]: velocidad de release, defectos escapados, evolución de falsos positivos, deuda de seguridad y ROI de calidad.']
      ];
      let prCat = 'Todos';
      function renderPrompts() {
        const cats = ['Todos', 'QA & Testing', 'AppSec & Remediación', 'Estrategia & QualityOps', 'Auditoría & Compliance'];
        document.getElementById('pr-filters').innerHTML = cats.map((c) => `<button data-prc="${c}" class="px-2.5 py-1 rounded-lg text-xs font-semibold border ${prCat === c ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'}">${c}</button>`).join('');
        document.querySelectorAll('[data-prc]').forEach((b) => b.addEventListener('click', () => { prCat = b.dataset.prc; renderPrompts(); }));
        const q = document.getElementById('pr-search').value.toLowerCase();
        const list = prompts.filter((p) => (prCat === 'Todos' || p[0] === prCat) && (!q || (p[1] + p[3]).toLowerCase().includes(q)));
        document.getElementById('pr-grid').innerHTML = list.map((p, i) => `<div class="p-4 rounded-xl bg-[#F5F7FB] border border-slate-200 flex flex-col justify-between gap-3">
          <div><div class="flex justify-between gap-2 mb-1"><strong class="text-xs sm:text-sm text-slate-900">${p[1]}</strong><span class="px-2 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-semibold text-[#F25C1F] shrink-0">${p[0]}</span></div>
          <div class="text-[11px] text-slate-500 mb-2">${p[2]}</div>
          <div class="p-3 rounded-lg bg-white border border-slate-200 font-mono text-[11px] leading-relaxed text-slate-700">${p[3].replace(/(\[[A-ZÁÉÍÓÚ0-9_\/]+\])/g, '<span class="prompt-var">$1</span>')}</div></div>
          <button data-pcp="${i}" class="self-end px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-[#F25C1F]">Copiar prompt</button></div>`).join('');
        document.querySelectorAll('[data-pcp]').forEach((b) => b.addEventListener('click', () => copyText(list[Number(b.dataset.pcp)][3], b)));
      }
      document.getElementById('pr-search').addEventListener('input', renderPrompts);
      renderPrompts();

      // 28 Conceptos Glosario
      const glossary = [
        ['QualityOps', 'Estrategia', 'Modelo operativo que unifica QA, seguridad y DevOps en flujos continuos.'],
        ['Shift-Left', 'QA', 'Adelantar pruebas y controles de seguridad a diseño y PR.'],
        ['Shift-Right', 'QA', 'Validar comportamiento real en producción (canarios, telemetría).'],
        ['SAST', 'AppSec', 'Análisis estático del código fuente sin ejecutarlo.'],
        ['DAST', 'AppSec', 'Análisis dinámico atacando la aplicación en ejecución.'],
        ['IAST', 'AppSec', 'Análisis interactivo que combina instrumentación interna durante tests.'],
        ['SCA', 'AppSec', 'Análisis de composición de software y librerías de terceros.'],
        ['RASP', 'AppSec', 'Autoprotección de aplicaciones en tiempo de ejecución.'],
        ['IaC Scanning', 'AppSec', 'Revisión de plantillas Terraform/Kubernetes antes de desplegar.'],
        ['SBOM (CycloneDX/SPDX)', 'AppSec', 'Inventario legible por máquina de componentes y dependencias.'],
        ['SLSA', 'AppSec', 'Marco de integridad para asegurar la cadena de suministro de builds.'],
        ['EPSS y CISA KEV', 'AppSec', 'Probabilidad real de explotación y catálogo de CVEs activamente explotadas.'],
        ['TDD / BDD / SDD', 'QA', 'Desarrollo guiado por tests, comportamiento o especificaciones vivas.'],
        ['Mutation Testing', 'QA', 'Evalúa la calidad de tus tests inyectando pequeños fallos sintéticos.'],
        ['Flaky Tests', 'QA', 'Pruebas intermitentes que fallan o pasan sin cambios de código.'],
        ['Alert Fatigue', 'AppSec', 'Desensibilización del equipo ante un exceso de falsos positivos.'],
        ['Verdadero vs Falso Positivo', 'AppSec', 'Vulnerabilidad real confirmada frente a alarma sin riesgo real.'],
        ['Zombie API / BOLA', 'AppSec', 'Endpoint olvidado o fallo de autorización por objeto en APIs.'],
        ['Slopsquatting', 'IA', 'Ataque que registra paquetes con nombres frecuentemente alucinados por LLMs.'],
        ['Threat Modeling (STRIDE)', 'AppSec', 'Análisis estructurado de amenazas antes de programar.'],
        ['DORA Metrics', 'Estrategia', 'Frecuencia despliegue, Lead Time, CFR y MTTR.'],
        ['Change Failure Rate (CFR)', 'Estrategia', 'Porcentaje de despliegues que causan incidentes o rollback.'],
        ['MTTR', 'Estrategia', 'Tiempo medio de recuperación tras un fallo en producción.'],
        ['Defect Escape Rate', 'QA', 'Porcentaje de bugs que llegan a producción sin ser detectados antes.'],
        ['Identidades no humanas (NHI)', 'AppSec', 'Tokens, claves y cuentas de servicio usadas por bots o agentes.'],
        ['Human-in-the-Loop (HITL)', 'IA', 'Pausa obligatoria para aprobación humana en acciones críticas.'],
        ['Log Append-Only', 'IA', 'Registro inalterable que solo permite añadir entradas firmadas.'],
        ['OWASP Top 10 LLM', 'IA', 'Referencia de principales riesgos en aplicaciones y agentes con LLMs.']
      ];
      let glCat = 'Todos';
      function renderGloss() {
        document.getElementById('gl-filters').innerHTML = ['Todos', 'QA', 'AppSec', 'Estrategia', 'IA'].map((c) => `<button data-gc="${c}" class="px-2.5 py-1 rounded-lg text-xs font-semibold border ${glCat === c ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-600 border-slate-200'}">${c}</button>`).join('');
        document.querySelectorAll('[data-gc]').forEach((b) => b.addEventListener('click', () => { glCat = b.dataset.gc; renderGloss(); }));
        const q = document.getElementById('gl-search').value.toLowerCase();
        const items = glossary.filter(([t, c, d]) => (glCat === 'Todos' || c === glCat) && (!q || (t + d).toLowerCase().includes(q)));
        const catImpact = {
          QA: 'Reduce la fuga de defectos a producción y evita que el volumen de código asistido por IA sature a los equipos manuales.',
          AppSec: 'Recorta el ruido de falsos positivos (49 %) y blinda el código y las APIs frente a vulnerabilidades explotables en producción.',
          Estrategia: 'Alinea a Dirección, Ingeniería, QA y Seguridad bajo métricas compartidas de velocidad estable y riesgo medible.',
          IA: 'Garantiza trazabilidad, límites de permisos y control humano cuando modelos y agentes operan en flujos reales.'
        };
        document.getElementById('gl-list').innerHTML = items.map(([t, c, d]) => `<div class="accordion-item border border-slate-200 rounded-xl bg-[#F5F7FB] overflow-hidden"><button class="w-full px-4 py-2.5 flex justify-between items-center text-left text-xs sm:text-sm font-bold text-slate-900"><span>${t} <span class="ml-1.5 text-[10px] font-semibold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-500">${c}</span></span><span class="accordion-chevron text-slate-400 text-xs">▼</span></button><div class="accordion-content border-t border-slate-100"><div class="glossary-blocks"><div class="glossary-block"><div class="glossary-label">Qué es</div><p class="glossary-text">${d}</p></div><div class="glossary-block glossary-block--impact"><div class="glossary-label">Impacto en calidad / riesgo</div><p class="glossary-text">${catImpact[c] || catImpact.Estrategia}</p></div><div class="glossary-block"><div class="glossary-label">Aplicación práctica</div><p class="glossary-text">Integra ${t} como criterio verificable dentro de tus Quality Gates de CI/CD y revisa su evolución en cada release.</p></div></div></div></div>`).join('');
        document.querySelectorAll('#gl-list .accordion-item > button').forEach((b) => b.addEventListener('click', () => b.parentElement.classList.toggle('open')));
      }
      document.getElementById('gl-search').addEventListener('input', renderGloss);
      renderGloss();

      // Quiz 8 preguntas
      const quiz = [
        { q: '¿Qué porcentaje medio de código se estima generado o asistido por IA en 2026?', o: ['28%', '53%', '76%'], a: 1, e: 'La media estimada reportada por los equipos es del 53%.' },
        { q: '¿Qué porcentaje de alertas de seguridad son verdaderos positivos?', o: ['51%', '74%', '88%'], a: 0, e: 'Solo el 51% son verdaderos positivos; el 49% restante es ruido operativo.' },
        { q: '¿Cuál es el obstáculo #1 para converger QA y seguridad?', o: ['Falta de presupuesto', 'KPIs y prioridades opuestas (31%)', 'Resistencia cultural'], a: 1, e: 'Los incentivos desalineados (31%) y los silos (30,5%) encabezan la lista.' },
        { q: '¿Qué % de equipos de seguridad reporta integración total en DevOps?', o: ['9,0%', '26,6%', '48,0%'], a: 0, e: 'Solo el 9,0% de AppSec y el 26,6% de QA reportan integración total/mayoritaria.' },
        { q: '¿Qué práctica proactiva de seguridad tiene solo un 3,6% de adopción?', o: ['SAST', 'Threat Modeling', 'API testing'], a: 1, e: 'Threat Modeling es una de las mayores palancas infrautilizadas.' },
        { q: '¿Qué enfoque prioriza mejor las vulnerabilidades SCA reales?', o: ['CVSS puro sin contexto', 'EPSS + CISA KEV + alcanzabilidad', 'Orden alfabético'], a: 1, e: 'Combinar probabilidad real, explotación activa y alcanzabilidad reduce el ruido.' },
        { q: 'En una matriz RACI, ¿cuántos «A» (Accountable) debe haber por fila?', o: ['Exactamente uno', 'Al menos tres', 'Ninguno'], a: 0, e: 'Un único Accountable evita la difusión de responsabilidad en releases.' },
        { q: '¿Dónde deben almacenarse los logs de auditoría de agentes IA?', o: ['En la memoria del chat', 'En infraestructura externa append-only', 'En comentarios del PR'], a: 1, e: 'Los logs inalterables firmados deben vivir fuera del LLM.' }
      ];
      let qState = lsGet('quiz', {});
      function renderQuiz() {
        let ans = 0, ok = 0;
        document.getElementById('qz-list').innerHTML = quiz.map((item, qi) => {
          const pick = qState[qi];
          if (pick !== undefined) { ans++; if (pick === item.a) ok++; }
          return `<div class="p-4 rounded-xl bg-[#F5F7FB] border border-slate-200 text-xs sm:text-sm">
            <div class="font-bold text-slate-900 mb-2">${qi + 1}. ${item.q}</div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">${item.o.map((opt, oi) => {
              let cls = 'bg-white border-slate-200 hover:border-[#F25C1F]';
              if (pick !== undefined) {
                if (oi === item.a) cls = 'bg-emerald-50 border-[#F25C1F] text-[#F25C1F] font-bold';
                else if (oi === pick) cls = 'bg-rose-50 border-[#F25C1F] text-[#F25C1F]';
              }
              return `<button data-qi="${qi}" data-oi="${oi}" class="qz-btn p-2.5 rounded-lg border text-left text-xs ${cls}">${opt}</button>`;
            }).join('')}</div>
            ${pick !== undefined ? `<div class="mt-2 text-xs text-slate-600"><strong>Explicación:</strong> ${item.e}</div>` : ''}
          </div>`;
        }).join('');
        document.getElementById('qz-score').textContent = `${ok} / ${quiz.length}`;
        document.getElementById('qz-bar').style.width = `${(ans / quiz.length) * 100}%`;
        const sum = document.getElementById('qz-summary');
        if (ans === quiz.length) {
          sum.classList.remove('hidden');
          sum.innerHTML = `<strong>Resultado final: ${ok}/${quiz.length}.</strong> ${ok >= 7 ? 'Excelente dominio ejecutivo y técnico de QualityOps 2026.' : ok >= 4 ? 'Buena base; repasa los módulos de AppSec y Gobernanza.' : 'Te recomendamos recorrer las calculadoras y el glosario antes de reintentarlo.'}`;
        } else sum.classList.add('hidden');
        document.querySelectorAll('.qz-btn').forEach((b) => b.addEventListener('click', () => { qState[Number(b.dataset.qi)] = Number(b.dataset.oi); lsSet('quiz', qState); renderQuiz(); }));
      }
      document.getElementById('qz-reset').addEventListener('click', () => { qState = {}; lsSet('quiz', qState); renderQuiz(); });
      renderQuiz();
      // Montar 11 Audio Briefings (7 pestañas + 4 laboratorios) con Hover + Focus estricto
      if (window.CORP_AUDIO && window.QOPS_AUDIO_DATA) {
        document.querySelectorAll('.qops-audio-slot[data-audio-tab]').forEach((slot) => {
          const item = window.QOPS_AUDIO_DATA.tabs[slot.dataset.audioTab];
          if (item) window.CORP_AUDIO.mount(slot, item, { compact: false });
        });
        document.querySelectorAll('.qops-lab-audio[data-audio-lab]').forEach((slot) => {
          const item = window.QOPS_AUDIO_DATA.labs[slot.dataset.audioLab];
          const card = slot.closest('.card');
          if (item) window.CORP_AUDIO.mount(slot, item, { compact: true, hoverZoneEl: card || slot });
        });
      }

      // Evaluador CISO: 4 preguntas obligatorias a proveedores de Pentesting Agéntico (2026)
      const pvChecks = Array.from(document.querySelectorAll('.pv-check'));
      const pvVerdict = document.getElementById('pentest-vendor-verdict');
      const pvCopyBtn = document.getElementById('btn-copy-pentest-eval');
      if (pvChecks.length && pvVerdict) {
        let pvState = lsGet('pentest_vendor_4q', { residency: true, scope: true, hitl: true, depth: false });
        pvChecks.forEach((cb) => { cb.checked = Boolean(pvState[cb.dataset.pv]); });
        const renderPv = () => {
          const ok = pvChecks.filter((c) => c.checked).length;
          const missing = pvChecks.filter((c) => !c.checked).map((c) => c.dataset.pv);
          let badge = 'BLOQUEAR COMPRA';
          let msg = 'Faltan controles críticos de privacidad, scope o trazabilidad. Mantener en evaluación offline hasta aportar evidencia contractual y técnica.';
          if (ok === 4) {
            badge = 'APROBABLE CON HITL';
            msg = 'Cumple las 4 condiciones de confianza (residencia, scope/log append-only, firma humana HITL y profundidad reproducible). Listo para pasar del 55 % Shadow AI a uso corporativo aprobado.';
          } else if (ok >= 2 && pvState.residency && pvState.scope) {
            badge = 'PILOTO CONDICIONADO';
            msg = 'Base de privacidad y alcance cubierta, pero exige cerrar los controles pendientes antes de ampliar a producción.';
          }
          pvVerdict.innerHTML = `<div class="flex flex-wrap items-center justify-between gap-2 mb-1"><span class="badge">${badge}</span><span class="font-mono text-[11px] text-slate-500">Cobertura: ${ok} / 4 criterios CISO</span></div><p class="text-slate-700">${msg}</p>`;
          return { ok, badge, msg, missing };
        };
        pvChecks.forEach((cb) => cb.addEventListener('change', () => {
          pvState[cb.dataset.pv] = cb.checked;
          lsSet('pentest_vendor_4q', pvState);
          renderPv();
        }));
        const getMd = () => {
          const r = renderPv();
          const labels = {
            residency: '1. Residencia de datos y modelos (local/UE, sin reentrenamiento)',
            scope: '2. Límites duros de scope/permisos + log append-only',
            hitl: '3. Punto explícito de firma humana (HITL)',
            depth: '4. Evidencia reproducible de profundidad en lógica de negocio'
          };
          return [
            '# Acta de Evaluación CISO — Agentes de Pentesting IA (2026)',
            `- **Veredicto:** ${r.badge} (${r.ok}/4)`,
            `- **Diagnóstico:** ${r.msg}`,
            '',
            '## Checklist de los 4 criterios obligatorios',
            ...Object.entries(labels).map(([k, txt]) => `- [${pvState[k] ? 'x' : ' '}] ${txt}`),
            '',
            '> Referencia: PortSwigger *Going Deeper: AI Agents and Pentesting 2026* (N=918) · Matriz fenix.ninja (QualityOps + corporate-ai-mcp).'
          ].join('\n');
        };
        renderPv();
        if (pvCopyBtn) pvCopyBtn.addEventListener('click', () => copyText(getMd(), () => {
          const prev = pvCopyBtn.textContent;
          pvCopyBtn.textContent = '✓ Acta copiada';
          setTimeout(() => { pvCopyBtn.textContent = prev; }, 1600);
        }));
      }
    });