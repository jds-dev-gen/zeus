/**
 * Zeus · Hoje — agenda e tarefas do dia para a página principal do Zeus.
 *
 * Instalação (uma vez por conta Google):
 *  1. Cola este código num projeto novo do Apps Script (script.new), substituindo o que lá estiver.
 *  2. Serviços (+) › "Google Tasks API" › Adicionar.
 *  3. Implementar › Nova implementação › Tipo: Aplicação Web.
 *     Executar como: Eu · Quem tem acesso: Qualquer pessoa.
 *  4. Autoriza o acesso e copia o URL da aplicação Web para o Zeus.
 *
 * Lê a agenda e as tarefas desta conta. As alterações possíveis são nas tarefas (Google Tasks) e nos eventos marcados pelo Zeus:
 * marcar como feita, criar, mudar o título ou a data, mudar de lista e criar ou mudar o nome das listas (uma por tema) — é assim que as tarefas do MacGyver aparecem também
 * no telemóvel. Só responde a quem tiver a chave abaixo, que só o Zeus conhece.
 * Versão 3: cada tema das Tarefas do Zeus tem a sua lista no Google Tasks.
 * Versão 4: as Tarefas do Zeus podem marcar eventos no calendário principal desta conta (criar, mudar e tirar só os eventos que o próprio Zeus criou).
 */
var ZEUS_KEY = '';
var TASKS_MISSING = 'Falta o serviço Google Tasks API: no editor, Serviços (+) › Google Tasks API › Adicionar, e depois uma versão nova da implementação.';

function doGet(e) {
  var p = (e && e.parameter) || {};
  if (ZEUS_KEY && p.k !== ZEUS_KEY) return out_({ ok: false, error: 'Chave errada.' });
  try {
    // eventos marcados pelas Tarefas do Zeus (só no calendário principal; só mexe nos que têm a marca do Zeus)
    if (p.action === 'event' && p.title && /^\d{4}-\d{2}-\d{2}$/.test(p.date || '')) {
      var cal = CalendarApp.getDefaultCalendar(), ev, desc = (p.notes ? String(p.notes).slice(0, 4000) + '\n\n' : '') + 'Marcado pelas Tarefas do Zeus';
      if (/^\d{2}:\d{2}$/.test(p.time || '')) {
        var st = new Date(p.date + 'T' + p.time + ':00'), en = new Date(st.getTime() + Math.max(5, Math.min(1440, parseInt(p.dur, 10) || 60)) * 60000);
        ev = cal.createEvent(String(p.title).slice(0, 500), st, en, { description: desc });
      } else ev = cal.createAllDayEvent(String(p.title).slice(0, 500), new Date(p.date + 'T00:00:00'), { description: desc });
      ev.setTag('zeus', '1');
      return out_({ ok: true, v: 4, id: ev.getId(), calendar: cal.getName() });
    }
    if ((p.action === 'eventUpdate' || p.action === 'eventDelete') && p.id) {
      var e0 = CalendarApp.getDefaultCalendar().getEventById(p.id);
      if (!e0) return out_({ ok: true, v: 4, gone: true });
      if (e0.getTag('zeus') !== '1') return out_({ ok: false, error: 'Esse evento não foi marcado pelo Zeus.' });
      if (p.action === 'eventDelete') { e0.deleteEvent(); return out_({ ok: true, v: 4 }); }
      if (p.title) e0.setTitle(String(p.title).slice(0, 500));
      if (/^\d{4}-\d{2}-\d{2}$/.test(p.date || '')) {
        if (/^\d{2}:\d{2}$/.test(p.time || '')) { var s1 = new Date(p.date + 'T' + p.time + ':00'); e0.setTime(s1, new Date(s1.getTime() + Math.max(5, Math.min(1440, parseInt(p.dur, 10) || 60)) * 60000)); }
        else e0.setAllDayDate(new Date(p.date + 'T00:00:00'));
      }
      return out_({ ok: true, v: 4 });
    }
    if (p.action === 'done' && p.list && p.task) {
      if (typeof Tasks === 'undefined') return out_({ ok: false, error: TASKS_MISSING });
      Tasks.Tasks.patch({ status: 'completed' }, p.list, p.task);
      return out_({ ok: true });
    }
    if (p.action === 'add' && p.title) {
      if (typeof Tasks === 'undefined') return out_({ ok: false, error: TASKS_MISSING });
      var list = p.list || '@default';
      var t = { title: String(p.title).slice(0, 500), notes: p.notes ? String(p.notes).slice(0, 4000) : '' };
      if (/^\d{4}-\d{2}-\d{2}$/.test(p.due || '')) t.due = p.due + 'T00:00:00.000Z';
      var made = Tasks.Tasks.insert(t, list);
      return out_({ ok: true, v: 4, id: made.id, list: list === '@default' ? defaultList_() : list });
    }
    if (p.action === 'update' && p.list && p.task) {
      if (typeof Tasks === 'undefined') return out_({ ok: false, error: TASKS_MISSING });
      var patch = {};
      if (p.title) patch.title = String(p.title).slice(0, 500);
      if (p.notes != null && p.notes !== '') patch.notes = String(p.notes).slice(0, 4000);
      if (/^\d{4}-\d{2}-\d{2}$/.test(p.due || '')) patch.due = p.due + 'T00:00:00.000Z';
      if (p.status === 'needsAction' || p.status === 'completed') patch.status = p.status;
      if (p.due === 'none') {   // tirar a data: o patch não apaga campos, por isso atualiza-se a tarefa inteira sem a data
        var cur = Tasks.Tasks.get(p.list, p.task);
        for (var k in patch) cur[k] = patch[k];
        delete cur.due;
        Tasks.Tasks.update(cur, p.list, p.task);
        return out_({ ok: true, v: 4 });
      }
      Tasks.Tasks.patch(patch, p.list, p.task);
      return out_({ ok: true, v: 4 });
    }
    // a lista de um tema (procura pelo nome; cria-a se não existir). Sem nome: a lista principal.
    if (p.action === 'list') {
      if (typeof Tasks === 'undefined') return out_({ ok: false, error: TASKS_MISSING });
      if (!p.title) return out_({ ok: true, v: 4, id: defaultList_() });
      var name = String(p.title).slice(0, 100), all = (Tasks.Tasklists.list({ maxResults: 100 }).items) || [];
      for (var i = 0; i < all.length; i++) if (String(all[i].title).trim().toLowerCase() === name.trim().toLowerCase()) return out_({ ok: true, v: 4, id: all[i].id, found: true });
      var nl = Tasks.Tasklists.insert({ title: name });
      return out_({ ok: true, v: 4, id: nl.id, created: true });
    }
    if (p.action === 'renameList' && p.list && p.title) {
      if (typeof Tasks === 'undefined') return out_({ ok: false, error: TASKS_MISSING });
      Tasks.Tasklists.patch({ title: String(p.title).slice(0, 100) }, p.list);
      return out_({ ok: true, v: 4 });
    }
    // passar uma tarefa para outra lista: cria-a lá (com tudo) e apaga a antiga
    if (p.action === 'move' && p.list && p.task && p.to) {
      if (typeof Tasks === 'undefined') return out_({ ok: false, error: TASKS_MISSING });
      var old = Tasks.Tasks.get(p.list, p.task);
      var nt = { title: old.title, notes: old.notes || '', status: old.status };
      if (old.due) nt.due = old.due;
      var moved = Tasks.Tasks.insert(nt, p.to);
      Tasks.Tasks.remove(p.list, p.task);
      return out_({ ok: true, v: 4, id: moved.id, list: p.to });
    }
    if (p.action === 'delete' && p.list && p.task) {
      if (typeof Tasks === 'undefined') return out_({ ok: false, error: TASKS_MISSING });
      Tasks.Tasks.remove(p.list, p.task);
      return out_({ ok: true, v: 4 });
    }
    return out_(hoje_(p.date, p.days, p.all === '1'));
  } catch (err) {
    return out_({ ok: false, error: String(err && err.message || err) });
  }
}

// o email da conta (com "Executar como: Eu" o utilizador ativo pode vir vazio; o efetivo é o dono do script)
function account_() {
  try { return Session.getEffectiveUser().getEmail() || Session.getActiveUser().getEmail() || ''; } catch (x) { return ''; }
}

// o id deste projeto: o Zeus usa-o para abrir logo o projeto certo da próxima vez que for preciso atualizar o código
function scriptId_() {
  try { return ScriptApp.getScriptId(); } catch (x) { return ''; }
}

function defaultList_() {
  try { return Tasks.Tasklists.get('@default').id; } catch (x) { return '@default'; }
}

function hoje_(dateStr, daysStr, all) {
  var tz = Session.getScriptTimeZone();
  var start = dateStr ? new Date(dateStr + 'T00:00:00') : new Date();
  start.setHours(0, 0, 0, 0);
  // days: quantos dias a partir de date (1 = só esse dia; o MacGyver pede os próximos dias)
  var days = Math.max(1, Math.min(31, parseInt(daysStr, 10) || 1));
  var end = new Date(start.getTime()); end.setDate(end.getDate() + days);
  var today = Utilities.formatDate(start, tz, 'yyyy-MM-dd');
  var last = new Date(end.getTime()); last.setDate(last.getDate() - 1);
  var upto = Utilities.formatDate(last, tz, 'yyyy-MM-dd');

  // agenda: todos os calendários visíveis
  var events = [];
  CalendarApp.getAllCalendars().forEach(function (cal) {
    try { if (cal.isHidden() || !cal.isSelected()) return; } catch (x) {}
    cal.getEvents(start, end).forEach(function (ev) {
      var mine = null;
      try { mine = ev.getMyStatus(); } catch (x) {}
      if (mine && String(mine) === 'NO') return; // recusados
      var desc = '';
      try { desc = ev.getDescription() || ''; } catch (x) {}
      var meet = (desc.match(/https:\/\/meet\.google\.com\/[a-z0-9-]+/i) || [''])[0];
      events.push({
        id: ev.getId(),
        title: ev.getTitle() || '(sem título)',
        start: ev.getStartTime().toISOString(),
        end: ev.getEndTime().toISOString(),
        allDay: ev.isAllDayEvent(),
        calendar: cal.getName(),
        color: cal.getColor(),
        location: ev.getLocation() || '',
        meet: meet
      });
    });
  });

  // tarefas: por fazer, com data até hoje (inclui as atrasadas)
  var tasks = [];
  if (typeof Tasks === 'undefined') {
    return { ok: true, v: 4, account: account_(), script: scriptId_(), date: today, events: events, tasks: [], tasksError: TASKS_MISSING };
  }
  var lists = (Tasks.Tasklists.list({ maxResults: 100 }).items) || [];
  lists.forEach(function (l) {
    var page = null;
    do {
      var r = Tasks.Tasks.list(l.id, { showCompleted: false, showHidden: false, maxResults: 100, pageToken: page });
      (r.items || []).forEach(function (t) {
        if (!t.title) return;
        // all: todas as tarefas por fazer (com ou sem data) — é o que as Tarefas do Zeus pedem
        if (!t.due && !all) return;
        var due = t.due ? String(t.due).slice(0, 10) : '';
        if (due > upto && !all) return;
        tasks.push({ id: t.id, list: l.id, listName: l.title, title: t.title, due: due, overdue: !!due && due < today, notes: t.notes || '' });
      });
      page = r.nextPageToken;
    } while (page);
  });

  return { ok: true, v: 4, all: !!all, account: account_(), script: scriptId_(), date: today, events: events, tasks: tasks };
}

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
