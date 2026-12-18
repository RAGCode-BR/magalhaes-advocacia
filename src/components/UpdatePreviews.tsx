import { BrandLogo, BrandWordmark } from "@/components/BrandLogo";
import type { ReactNode } from "react";
import {
  FileText,
  GripVertical,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  AlertTriangle,
  Archive,
  Bell,
  CalendarCheck2,
  CalendarDays,
  CalendarRange,
  CalendarHeart,
  Flag,
  FileDown,
  Download,
  ImagePlus,
  LayoutDashboard,
  ListTodo,
  Link2,
  MousePointer2,
  Paperclip,
  Pin,
  Pencil,
  Eye,
  ReceiptText,
  Lock,
  Plus,
  RefreshCw,
  RotateCcw,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Sparkles,
  KanbanSquare,
  Trash2,
  Menu,
  Moon,
  PanelLeft,
  LogOut,
  ShieldCheck,
  Megaphone,
} from "lucide-react";
import { APP_UPDATES, type UpdatePreviewKind } from "@/lib/app-updates";
import { CalendarTaskPin } from "@/components/CalendarTaskPin";
import businessMentoringLogo from "@/assets/magalhaes-logo.png";
import goldLogo from "@/assets/magalhaes-logo-gold.png";

function ClientCalendarReferencesPreview() {
  return <PreviewGrid label="Prévia do calendário dos clientes e referências por tópico">
    <div className="overflow-hidden rounded-xl border bg-background text-[10px] shadow-sm">
      <div className="border-b bg-muted/30 p-3 font-semibold">Clientes <span className="float-right">⌄</span></div>
      <div className="p-3"><p className="rounded-md bg-primary/10 px-2 py-1.5 font-medium text-primary">Cliente Exemplo · Calendário</p>
        <div className="mt-2 flex flex-wrap gap-1 text-[9px]">{['Cadastro', 'Sistemas e senhas', 'Referências'].map(label => <span key={label} className="rounded-md border px-2 py-1">{label}</span>)}</div>
        <div className="mt-3 grid grid-cols-2 overflow-hidden rounded-lg border"><div className="min-h-20 border-r p-2"><p className="text-muted-foreground">16</p><p className="mt-2 truncate rounded bg-primary px-2 py-1 text-primary-foreground">Campanha de verão</p></div><div className="p-2"><p className="text-muted-foreground">17</p><p className="mt-2 truncate rounded bg-primary px-2 py-1 text-primary-foreground">Revisar publicação</p></div></div>
      </div>
    </div>
    <div className="rounded-xl border bg-background p-3 text-[10px] shadow-sm"><p className="font-semibold">Referências</p><p className="mt-1 text-muted-foreground">Organizadas por campanha ou assunto</p>
      <div className="mt-3 rounded-lg border p-2"><p className="font-medium">Campanha de verão (2)</p><div className="mt-2 grid grid-cols-2 gap-2"><div className="rounded-md border p-2"><div className="h-10 rounded bg-gradient-to-br from-sky-100 to-amber-100" /><p className="mt-1">Inspiração visual</p></div><div className="rounded-md border p-2"><Link2 className="mb-2 h-4 w-4 text-primary" /><p>Post de referência</p><p className="mt-1 text-primary underline">example.com/post</p></div></div></div>
      <div className="mt-2 rounded-lg border p-2 font-medium">Gincana (1)</div>
    </div>
  </PreviewGrid>;
}

function PreviewGrid({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div
      className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,220px),1fr))] gap-3"
      aria-label={label}
      data-update-preview-grid
    >
      {children}
    </div>
  );
}

function SubtaskPastedPrintsPreview() {
  return (
    <div aria-label="Prévia de print colado na descrição de uma subtarefa" className="mx-auto w-full max-w-xs rounded-xl border bg-background p-3 text-[10px] shadow-sm">
      <strong>Editar subtarefa</strong>
      <p className="mt-2 text-muted-foreground">Descrição</p>
      <div className="mt-1 rounded-lg border px-2 py-2">
        <p>Revisar a arte da campanha</p>
        <div data-subtask-print-preview className="mt-2 flex h-16 items-center justify-center rounded-md border bg-muted/40 text-primary">
          <ImagePlus className="h-6 w-6" />
          <span className="ml-2">Prévia do print colado</span>
        </div>
      </div>
      <p className="mt-2 text-muted-foreground">Após salvar: Arquivos da subtarefa (1)</p>
    </div>
  );
}

function AutomaticSafeUpdatePreview() {
  return (
    <div aria-label="Prévia da atualização automática segura" className="mx-auto w-full max-w-sm rounded-xl border bg-background p-3 text-[10px] shadow-sm">
      <div className="flex items-center gap-2 rounded-lg border border-primary/25 bg-primary/5 p-2">
        <Sparkles className="h-4 w-4 text-primary" />
        <div><strong>Nova versão disponível</strong><p className="text-muted-foreground">Instalação automática quando for seguro</p></div>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <div className="rounded-lg border p-2"><CheckCircle2 className="mb-1 h-3.5 w-3.5 text-emerald-600" /><strong>Sem edição aberta</strong><p className="text-muted-foreground">Atualiza a página</p></div>
        <div className="rounded-lg border p-2"><Clock3 className="mb-1 h-3.5 w-3.5 text-amber-600" /><strong>Trabalho em andamento</strong><p className="text-muted-foreground">Aguarda para instalar</p></div>
      </div>
    </div>
  );
}

function SubtaskDraggedImagesPreview() {
  return (
    <div aria-label="Prévia de imagens arrastadas para uma subtarefa" className="mx-auto w-full max-w-xs rounded-xl border bg-background p-3 text-[10px] shadow-sm">
      <strong>Editar subtarefa</strong>
      <p className="mt-2 text-muted-foreground">Descrição</p>
      <div className="mt-1 rounded-lg border-2 border-dashed border-primary bg-primary/5 px-3 py-4 text-center text-primary">
        <ImagePlus className="mx-auto mb-1 h-5 w-5" />
        Arraste imagens aqui
      </div>
      <div data-subtask-drag-preview className="mt-2 flex items-center gap-2 rounded-lg border p-2">
        <div className="h-10 w-12 rounded bg-gradient-to-br from-sky-200 to-amber-100" />
        <div><strong>imagem-campanha.png</strong><p className="text-muted-foreground">Prévia antes de salvar</p></div>
      </div>
      <p className="mt-2 text-muted-foreground">Após salvar: Arquivos da subtarefa (1)</p>
    </div>
  );
}

function SubtaskFileThumbnailsPreview() {
  return (
    <div aria-label="Prévia das miniaturas dos arquivos da subtarefa" className="mx-auto w-full max-w-sm rounded-xl border bg-background p-3 text-[10px] shadow-sm">
      <strong>Subtarefa · Arquivos</strong>
      <div className="mt-2 flex items-center gap-2 rounded-lg border p-2">
        <div data-subtask-file-thumbnail className="h-10 w-10 shrink-0 rounded bg-gradient-to-br from-sky-200 via-emerald-100 to-amber-100" />
        <span className="min-w-0 flex-1 truncate">imagem-campanha.png</span>
        <Download className="h-3.5 w-3.5" />
      </div>
      <div className="mt-1 flex items-center gap-2 rounded-lg border p-2">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-muted"><FileDown className="h-4 w-4" /></span>
        <span className="min-w-0 flex-1 truncate">briefing.pdf</span>
        <Download className="h-3.5 w-3.5" />
      </div>
    </div>
  );
}

function SubtaskAttachmentIndicatorPreview() {
  return (
    <div aria-label="Prévia do indicador de anexos na subtarefa recolhida" className="mx-auto w-full max-w-sm rounded-xl border bg-background p-3 text-[10px] shadow-sm">
      <p className="mb-2 font-semibold">Subtarefas (1)</p>
      <div className="rounded-lg border bg-muted/20 p-2">
        <div className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-muted-foreground" /><strong className="min-w-0 flex-1 truncate">Revisar arte da campanha</strong><ChevronDown className="h-3.5 w-3.5 -rotate-90" /></div>
        <div className="mt-2 flex flex-wrap items-center gap-2 pl-6 text-muted-foreground">
          <span>Prazo 20/10</span>
          <span data-subtask-attachment-count className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1 font-medium text-primary"><Paperclip className="h-3 w-3" />2 arquivos</span>
        </div>
      </div>
    </div>
  );
}

function AgendaGoogleCompactActionsPreview() {
  return (
    <div aria-label="Prévia das ações compactas da Google Agenda" className="mx-auto w-full max-w-64 rounded-xl border bg-background p-3 text-[10px] shadow-sm">
      <div className="text-center">
        <strong>Google Agenda</strong>
        <p className="text-muted-foreground">Conectado como pessoa@exemplo.com</p>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-1">
        {(["Reconectar Google", "Desconectar", "Sincronizar agora"] as const).map((label) => (
          <span key={label} data-agenda-compact-action className={`flex min-w-0 items-center justify-center break-words rounded-full border px-1 py-1.5 text-center leading-tight ${label === "Sincronizar agora" ? "border-primary bg-primary text-primary-foreground" : ""}`}>{label}</span>
        ))}
      </div>
    </div>
  );
}

function AgendaGoogleConnectionLayoutPreview() {
  return (
    <div aria-label="Prévia da conexão da Google Agenda centralizada" className="mx-auto w-full max-w-sm rounded-xl border bg-background p-3 text-[10px] shadow-sm">
      <div className="text-center">
        <strong>Google Agenda</strong>
        <p className="text-muted-foreground">Conectado como pessoa@exemplo.com</p>
      </div>
      <div className="mt-3 overflow-x-auto">
        <div className="mx-auto flex w-max min-w-full items-center justify-center gap-1.5 pb-1">
          {(["Reconectar Google", "Desconectar", "Sincronizar agora"] as const).map((label) => (
            <span key={label} data-agenda-connection-control className={`shrink-0 whitespace-nowrap rounded-full border px-2 py-1 ${label === "Sincronizar agora" ? "border-primary bg-primary text-primary-foreground" : ""}`}>{label}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function ReportsPeriodLayoutPreview() {
  return (
    <div aria-label="Prévia do período dos Relatórios centralizado" className="mx-auto w-full max-w-sm rounded-xl border bg-background p-3 text-[10px] shadow-sm">
      <div className="text-center">
        <strong className="inline-flex items-center gap-1.5"><CalendarRange className="h-3.5 w-3.5 text-teal-700" /> Período analisado</strong>
        <p className="mt-1 text-muted-foreground">1 de outubro de 2026 até 31 de outubro de 2026</p>
      </div>
      <div className="mt-3 grid grid-cols-[1fr_1fr_auto] items-end gap-1.5">
        <div data-report-period-control className="min-w-0"><span>Início</span><p className="mt-1 rounded-full border px-2 py-1.5">01/10/2026</p></div>
        <div data-report-period-control className="min-w-0"><span>Fim</span><p className="mt-1 rounded-full border px-2 py-1.5">31/10/2026</p></div>
        <span data-report-period-control className="inline-flex items-center gap-1 rounded-full border px-2 py-1.5"><RotateCcw className="h-3 w-3" /> Mês vigente</span>
      </div>
    </div>
  );
}

function MobileClientCardsPreview() {
  return (
    <div aria-label="Prévia dos clientes em dois cartões por linha no celular" className="mx-auto grid w-full max-w-64 grid-cols-2 gap-2 text-[10px]">
      {["Cliente Exemplo A", "Cliente Exemplo B"].map((name, index) => (
        <div key={name} data-mobile-client-card className="flex min-w-0 flex-col rounded-xl border bg-background p-2.5 shadow-sm">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary/10 font-bold text-primary">{index === 0 ? "A" : "B"}</span>
          <strong className="mt-2 break-words leading-tight">{name}</strong>
          <span className="text-muted-foreground">Cliente ativo</span>
          <span className="mt-2 font-semibold">{index === 0 ? 8 : 5} <span className="font-normal text-muted-foreground">tarefas</span></span>
          <span className="mt-auto flex gap-2 border-t pt-2 text-primary">
            <FileDown className="h-3 w-3" /><Sparkles className="h-3 w-3" /><Pencil className="h-3 w-3" /><Archive className="h-3 w-3" /><Trash2 className="h-3 w-3 text-destructive" />
          </span>
        </div>
      ))}
    </div>
  );
}

function DashboardMobileMetricsPreview() {
  const items = [
    { label: "Total de tarefas", icon: ListTodo, color: "text-blue-600 bg-blue-50" },
    { label: "Concluídas", icon: CheckCircle2, color: "text-emerald-600 bg-emerald-50" },
    { label: "Pendentes", icon: Clock3, color: "text-amber-600 bg-amber-50" },
    { label: "Atrasadas", icon: AlertTriangle, color: "text-red-600 bg-red-50" },
  ];
  return (
    <div aria-label="Prévia dos indicadores do Dashboard em duas colunas no celular" className="mx-auto grid w-full max-w-64 grid-cols-2 gap-2 text-[10px]">
      {items.map(({ label, icon: Icon, color }) => (
        <div key={label} data-dashboard-metric className="flex min-w-0 items-start justify-between gap-1 rounded-xl border bg-background p-2.5 shadow-sm">
          <span className="min-w-0"><span className="block leading-tight text-muted-foreground">{label}</span><strong className="mt-1 block text-base leading-none">0</strong></span>
          <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-lg ${color}`}><Icon className="h-3.5 w-3.5" /></span>
        </div>
      ))}
    </div>
  );
}

function MobileObligationsMetricsPreview() {
  const items = [
    { label: "Atrasadas", icon: AlertTriangle, color: "text-red-600 bg-red-50" },
    { label: "Vencem hoje", icon: Clock3, color: "text-amber-600 bg-amber-50" },
    { label: "Próximos 7 dias", icon: CalendarCheck2, color: "text-primary bg-primary/10" },
    { label: "Concluídas no mês", icon: CheckCircle2, color: "text-emerald-600 bg-emerald-50" },
  ];
  return (
    <div aria-label="Prévia dos indicadores de Obrigações em duas colunas no celular" className="mx-auto grid w-full max-w-64 grid-cols-2 gap-2 text-[10px]">
      {items.map(({ label, icon: Icon, color }) => (
        <div key={label} data-obligation-metric className="min-w-0 rounded-xl border bg-background p-2.5 shadow-sm">
          <span className={`grid h-7 w-7 place-items-center rounded-lg ${color}`}><Icon className="h-4 w-4" /></span>
          <strong className="mt-1.5 block text-base leading-none">0</strong>
          <span className="mt-1 block leading-tight text-muted-foreground">{label}</span>
        </div>
      ))}
    </div>
  );
}

function MobileTaskToolbarPreview() {
  const chip = "min-w-0 flex-1 rounded-full border bg-background px-1.5 py-1 text-center shadow-sm";
  return (
    <div aria-label="Prévia dos controles de tarefas na mesma largura no celular" className="mx-auto w-full max-w-64 overflow-hidden rounded-2xl border bg-muted/20 text-[10px] shadow-sm">
      <div className="space-y-2.5 px-3 py-3">
        <div data-mobile-task-toolbar-row className="rounded-full border bg-background px-3 py-1.5 text-muted-foreground">⌕ Buscar tarefa pelo título...</div>
        <div data-mobile-task-toolbar-row className="flex w-full rounded-full border bg-muted/40 p-0.5">
          {['Kanban', 'Lista', 'Calendário'].map((label) => <span key={label} className={chip}>{label}</span>)}
        </div>
        <div data-mobile-task-toolbar-row className="flex w-full rounded-full border bg-muted/40 p-0.5">
          {['Todas', 'Atribuídas a mim', 'Criadas por mim'].map((label) => <span key={label} className={chip}>{label}</span>)}
        </div>
        <div data-mobile-task-toolbar-row className="w-full rounded-full border bg-background px-2 py-1 text-center shadow-sm">Filtros</div>
        <div data-mobile-task-toolbar-row className="grid w-full grid-cols-2 gap-1">
          {['Arquivos Cliente', 'Etiquetas', 'Coluna', 'Tarefa'].map((label) => <span key={label} className="rounded-full border bg-background px-1.5 py-1 text-center shadow-sm">{label}</span>)}
        </div>
      </div>
    </div>
  );
}

function DashboardFilterPanelPreview() {
  return (
    <div aria-label="Prévia dos filtros do Dashboard" className="mx-auto w-full max-w-sm text-[10px]">
      <span className="inline-flex rounded-full border bg-background px-3 py-1.5 font-semibold shadow-sm">☷ Filtros</span>
      <div className="mt-2 rounded-xl border bg-background p-3 shadow-sm">
        <div className="flex justify-between gap-2">
          <strong>Filtrar tarefas</strong>
          <span className="text-muted-foreground">Outubro de 2026</span>
        </div>
        <p className="mt-3 text-muted-foreground">Visualização rápida</p>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {['Todas', 'Vence hoje', 'Amanhã', 'Semana', 'Mês', 'Atrasadas', 'Sem prazo', 'Pendentes', 'Concluídas', 'Escolher período'].map((label) => (
            <span key={label} className={`rounded-full border px-2 py-1 ${label === 'Mês' ? 'bg-primary text-primary-foreground' : ''}`}>
              {label}
            </span>
          ))}
        </div>
        <div className="mt-3 border-t pt-2">
          <p className="text-muted-foreground">Refinar resultados</p>
          <div className="mt-1.5 grid grid-cols-2 gap-2">
            <div><span>Situação</span><p className="mt-1 rounded-full border px-2 py-1">Todas</p></div>
            <div><span>Responsável</span><p className="mt-1 rounded-full border px-2 py-1">Todos</p></div>
          </div>
          <p className="mt-2 text-right">Limpar filtros</p>
        </div>
      </div>
    </div>
  );
}

function TeamDistributionLabelsPreview() {
  return (
    <div
      aria-label="Prévia da distribuição da equipe com nomes em linhas separadas"
      className="mx-auto w-full max-w-64 rounded-xl border bg-background p-3 text-[10px] shadow-sm"
    >
      <strong>Distribuição da equipe</strong>
      <div className="mt-3 space-y-2.5">
        {[
          { name: "Ana Exemplo", done: "w-1/2", open: "w-1/5" },
          { name: "Bruno Exemplo", done: "w-1/3", open: "w-1/4" },
          { name: "Carla Exemplo", done: "w-2/5", open: "w-1/6" },
        ].map((person) => (
          <div key={person.name} data-team-preview-row className="grid grid-cols-[5rem_1fr] items-center gap-2">
            <span className="truncate">{person.name}</span>
            <span className="flex h-3 overflow-hidden rounded-r bg-muted/40">
              <span className={`${person.done} bg-emerald-600`} />
              <span className={`${person.open} bg-amber-500`} />
            </span>
          </div>
        ))}
      </div>
      <p className="mt-3 flex gap-3 text-muted-foreground">
        <span>● Concluídas</span><span>● Em aberto</span>
      </p>
    </div>
  );
}

function CompactEnvironmentsMobilePreview() {
  return (
    <div
      aria-label="Prévia dos dois ambientes visíveis em uma tela compacta"
      className="mx-auto w-full max-w-48 rounded-xl border bg-background p-2.5 text-[10px] shadow-sm"
    >
      <p className="text-center text-[9px] text-muted-foreground">Ambientes</p>
      <strong className="mt-1 block text-center text-[12px]">Escolha onde trabalhar</strong>
      <div className="mt-2 space-y-2">
        <div className="rounded-lg border border-primary/40 bg-primary/[0.025] p-2">
          <p className="flex items-center gap-1.5 font-semibold"><ShieldCheck className="h-3 w-3" /> Magalhães Advocacia</p>
          <p className="mt-1 text-muted-foreground">Ambiente ativo</p>
          <span className="mt-1 block rounded-full border px-2 py-0.5 text-center">Abrir painel</span>
        </div>
        <div className="rounded-lg border p-2">
          <p className="flex items-center gap-1.5 font-semibold"><Megaphone className="h-3 w-3" /> Marketing</p>
          <p className="mt-1 text-muted-foreground">Acesso autorizado</p>
          <span className="mt-1 block rounded-full bg-primary px-2 py-0.5 text-center text-primary-foreground">Acessar</span>
        </div>
      </div>
    </div>
  );
}

function AnimatedSidebarPreview() {
  return (
    <div
      aria-label="Prévia da barra lateral deslizando entre os estados aberto e recolhido"
      className="mx-auto flex w-full max-w-72 items-center justify-center gap-2 rounded-xl border bg-background p-3 text-[10px] shadow-sm"
    >
      <div className="flex h-36 w-11 shrink-0 flex-col items-center gap-2 rounded-lg border bg-muted/30 p-2">
        <span className="relative h-7 w-6 shrink-0 overflow-hidden">
          <img
            src={businessMentoringLogo}
            alt=""
            className="absolute -left-[3px] top-0 w-[120px] max-w-none"
          />
        </span>
        <span className="grid h-7 w-7 place-items-center rounded-full bg-primary/10 text-primary">
          <Menu className="h-4 w-4" />
        </span>
        <span className="h-3 w-3 rounded bg-muted-foreground/20" />
        <PanelLeft className="mt-auto h-4 w-4" />
      </div>
      <ArrowRight className="h-4 w-4 shrink-0 text-primary" />
      <div className="flex h-36 min-w-0 flex-1 flex-col gap-2 rounded-lg border bg-muted/30 p-2">
        <img src={businessMentoringLogo} alt="" className="h-6 w-full object-contain" />
        <strong>TaskFlow</strong>
        <span className="rounded-full bg-primary/10 px-2 py-1 text-primary">▦ Dashboard</span>
        <span className="px-2 py-1">☷ Minhas tarefas</span>
        <span className="mt-auto flex items-center gap-1 border-t pt-2">
          <Moon className="h-3 w-3" /> <PanelLeft className="h-3 w-3" />
        </span>
      </div>
    </div>
  );
}

function RecentUpdateHistoryPreview() {
  return (
    <div
      aria-label="Prévia do histórico com cinco atualizações recentes"
      className="mx-auto w-full max-w-64 rounded-xl border bg-background p-3 text-[10px] shadow-sm"
    >
      <strong>Histórico de atualizações</strong>
      <div className="mt-2 space-y-1.5">
        {APP_UPDATES.slice(0, 5).map(({ id, title }, index) => (
          <div key={id} className="flex items-center gap-2 rounded-md border px-2 py-1.5">
            <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-primary/10 text-primary">
              {index + 1}
            </span>
            <span className="truncate">{title}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function SidebarControlFooterPreview() {
  return (
    <div
      aria-label="Prévia do controle do menu junto ao modo noturno"
      className="mx-auto flex h-48 w-full max-w-56 flex-col overflow-hidden rounded-xl border bg-background text-[10px] shadow-sm"
    >
      <div className="flex-1 space-y-2 p-3">
        <strong>TaskFlow</strong>
        <div className="rounded-full bg-primary/10 px-2 py-1 text-primary">Dashboard</div>
        <div className="px-2 py-1 text-muted-foreground">Minhas tarefas</div>
      </div>
      <div className="flex items-center gap-2 border-t p-2">
        <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary/15 font-semibold">TF</span>
        <span className="min-w-0 flex-1 truncate font-medium">Seu perfil</span>
        <Moon className="h-4 w-4 shrink-0" aria-label="Modo noturno" />
        <PanelLeft className="h-4 w-4 shrink-0" aria-label="Recolher menu" />
        <LogOut className="h-4 w-4 shrink-0" aria-label="Sair" />
      </div>
    </div>
  );
}

function MobileLayoutPreview() {
  return (
    <PreviewGrid label="Prévia da navegação e das telas ajustadas para celular">
      <div className="mx-auto w-full max-w-52 overflow-hidden rounded-2xl border bg-background text-[10px] shadow-sm">
        <div className="flex items-center justify-between border-b p-2">
          <Menu className="h-4 w-4" />
          <strong>TaskFlow</strong>
          <span className="h-4 w-4 rounded-full bg-primary/20" />
        </div>
        <div className="space-y-2 p-2">
          <p className="font-semibold">Reuniões</p>
          <div className="rounded-md border px-2 py-1.5 text-muted-foreground">
            Buscar reunião...
          </div>
          <div className="rounded-md border px-2 py-1.5">Todos os clientes</div>
          <div className="rounded-md border px-2 py-1.5">Todos os participantes</div>
          <p className="rounded-md bg-muted px-2 py-1.5">Reuniões · Histórico · Configurações</p>
        </div>
      </div>
      <div className="mx-auto w-full max-w-52 overflow-hidden rounded-2xl border bg-background p-2 text-[10px] shadow-sm">
        <strong>CRM · Funil</strong>
        <p className="mt-1 text-muted-foreground">Deslize para ver as etapas →</p>
        <div className="mt-2 rounded-lg border border-t-4 border-t-emerald-500 bg-muted/20 p-2">
          <strong>Atendendo</strong>
          <div className="mt-2 rounded-md border bg-background p-2">Lead de exemplo · R$ 0,00</div>
        </div>
        <p className="mt-2 text-muted-foreground">Agenda · deslize para ver outros dias →</p>
      </div>
    </PreviewGrid>
  );
}

function CollaboratorSyncPreview() {
  return (
    <PreviewGrid label="Prévia dos colaboradores preservados e da tarefa atualizada para o participante">
      <div className="rounded-xl border bg-background p-3 text-[10px] shadow-sm">
        <p className="mb-2 text-[11px] font-semibold">Editar tarefa · Colaboradores</p>
        <div className="rounded-lg border p-2.5">
          <p className="text-muted-foreground">Colaboradores</p>
          <div className="mt-1.5 flex items-center justify-between rounded-md border bg-muted/30 px-2 py-1.5">
            <span>2 selecionados</span>
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          </div>
          <p className="mt-2 text-muted-foreground">Participantes carregados antes de salvar.</p>
        </div>
      </div>
      <div className="rounded-xl border bg-background p-3 text-[10px] shadow-sm">
        <p className="mb-2 text-[11px] font-semibold">Minhas tarefas · Atribuídas a mim</p>
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-emerald-900">
          <p className="font-medium">Revisar campanha</p>
          <p className="mt-1">Você foi adicionada como colaboradora.</p>
        </div>
        <p className="mt-2 text-muted-foreground">A lista recebe novas atribuições automaticamente.</p>
      </div>
    </PreviewGrid>
  );
}

function MeetingDeleteHistoryPreview() {
  return (
    <PreviewGrid label="Prévia da exclusão de reunião com histórico">
      <div className="rounded-xl border bg-background p-3 text-[10px] shadow-sm">
        <div
          className="mb-2 flex flex-wrap gap-1 rounded-lg bg-muted p-1"
          aria-label="Abas de reuniões"
        >
          <span className="rounded-md bg-background px-2 py-1 font-medium shadow-sm">Reuniões</span>
          <span className="px-2 py-1 text-muted-foreground">Histórico</span>
          <span className="px-2 py-1 text-muted-foreground">Configurações</span>
        </div>
        <p className="text-[11px] font-semibold">Reunião de exemplo</p>
        <p className="mt-1 text-muted-foreground">2 pautas · 1 tarefa · 1 ata</p>
        <div className="mt-3 flex items-center gap-2 rounded-lg border p-2">
          <Trash2 className="h-3.5 w-3.5 text-destructive" />
          <span>Excluir reunião</span>
        </div>
      </div>
      <div className="rounded-xl border border-destructive/30 bg-background p-3 text-[10px] shadow-sm">
        <p className="text-[11px] font-semibold">Excluir esta reunião?</p>
        <p className="mt-2 text-muted-foreground">Pautas e vínculos com atas serão removidos.</p>
        <p className="mt-1 text-muted-foreground">Tarefas e notas continuam disponíveis.</p>
        <span className="mt-3 inline-block rounded-md bg-destructive px-2 py-1 text-destructive-foreground">
          Excluir reunião
        </span>
      </div>
    </PreviewGrid>
  );
}

function MemberTeamDashboardPreview() {
  return (
    <div
      aria-label="Prévia do dashboard da equipe para colaboradores"
      className="overflow-hidden rounded-xl border bg-background shadow-sm"
    >
      <div className="bg-[#11295a] p-3 text-white">
        <p className="text-[9px] uppercase tracking-widest text-sky-200">Visão compartilhada</p>
        <p className="mt-1 text-sm font-bold">O trabalho da equipe</p>
        <div className="mt-3 grid grid-cols-2 gap-1.5 text-[9px] sm:grid-cols-4">
          <span className="rounded-md bg-white/10 p-2">
            Tarefas abertas
            <br />
            <strong className="text-amber-200">6 ↗</strong>
          </span>
          <span className="rounded-md bg-white/10 p-2">
            Tarefas concluídas
            <br />
            <strong className="text-emerald-200">4</strong>
          </span>
          <span className="rounded-md bg-white/10 p-2">
            Subtarefas abertas
            <br />
            <strong className="text-sky-200">3</strong>
          </span>
          <span className="rounded-md bg-white/10 p-2">
            Subtarefas concluídas
            <br />
            <strong className="text-emerald-200">5</strong>
          </span>
        </div>
      </div>
      <div className="border-b p-3 text-[10px]">
        <strong>Tarefas em andamento · 6</strong>
        <p className="mt-1 rounded border px-2 py-1 text-muted-foreground">
          Buscar por tarefa, cliente ou responsável
        </p>
        <p className="mt-1.5 border-b pb-1">Card principal · Cliente exemplo A ↗</p>
        <p className="mt-1.5">Card principal · Cliente exemplo B ↗</p>
        <div className="mt-2 rounded-lg border border-sky-200 bg-sky-50 p-2 text-slate-800">
          <strong>Resumo do card · Marketing</strong>
          <p className="mt-1">Tarefa exemplo · Em andamento</p>
          <p className="text-slate-600">Cliente exemplo A · Responsável da equipe</p>
        </div>
      </div>
      <div className="border-b p-3 text-[10px]">
        <div className="flex items-center justify-between gap-2">
          <strong>Demanda por cliente</strong>
          <span className="rounded border px-2 py-1 text-muted-foreground">
            Toda a equipe · Em aberto ▾
          </span>
        </div>
        <p className="mt-1 text-muted-foreground">Cards principais · Subtarefas</p>
        <div className="mt-2 space-y-2">
          <div>
            <span>Cliente exemplo A · 7</span>
            <span className="mt-1 flex h-2 overflow-hidden rounded-full">
              <span className="w-3/5 bg-blue-600" />
              <span className="w-2/5 bg-violet-500" />
            </span>
          </div>
          <div>
            <span>Cliente exemplo B · 4</span>
            <span className="mt-1 flex h-2 w-3/5 overflow-hidden rounded-full">
              <span className="w-1/2 bg-blue-600" />
              <span className="w-1/2 bg-violet-500" />
            </span>
          </div>
        </div>
      </div>
      <div className="grid gap-2 p-3 text-[10px] sm:grid-cols-2">
        <div className="rounded-lg border p-2">
          <strong>Quem está fazendo o quê</strong>
          <p className="mt-2">Pessoa da equipe · 2 tarefas e 3 subtarefas concluídas</p>
          <span className="mt-2 block h-1.5 w-3/4 rounded-full bg-emerald-500" />
        </div>
        <div className="rounded-lg border p-2">
          <strong>Entregas recentes</strong>
          <p className="mt-2">✓ Subtarefa concluída</p>
          <p className="mt-1 text-muted-foreground">Atividade visível no ambiente</p>
        </div>
      </div>
    </div>
  );
}

function ClientImportantDatesPreview() {
  return (
    <PreviewGrid label="Prévia das datas dos clientes e feriados nos calendários">
      <div className="rounded-xl border bg-background p-3 text-[10px] shadow-sm">
        <p className="flex items-center gap-1 font-semibold"><CalendarHeart className="h-3 w-3 text-amber-600" />Cliente · Datas importantes</p>
        <div className="mt-2 grid grid-cols-4 gap-0.5 rounded-lg bg-muted p-1 text-center text-[8px]" aria-label="Abas do cliente organizadas em duas linhas">
          {["Dados", "Datas", "Unidades", "Deptos.", "Sistemas", "Notas", "Anexos", "Arquivadas"].map((tab) => (
            <span key={tab} className={`min-w-0 truncate rounded px-0.5 py-1 ${tab === "Datas" ? "bg-background font-semibold text-foreground shadow-sm" : "text-muted-foreground"}`}>{tab}</span>
          ))}
        </div>
        <div className="mt-2 rounded-md border bg-muted/20 p-2">
          <p className="font-medium">Aniversário da fundadora</p>
          <p className="text-muted-foreground">18 de outubro · Todo ano</p>
        </div>
        <div className="mt-1 rounded-md border bg-muted/20 p-2">
          <p className="font-medium">Lançamento especial</p>
          <p className="text-muted-foreground">22 de outubro de 2026 · Uma única vez</p>
        </div>
      </div>
      <div className="rounded-xl border bg-background p-3 text-[10px] shadow-sm">
        <p className="flex items-center gap-1 font-semibold"><CalendarDays className="h-3 w-3" />Calendários · Outubro</p>
        <div className="mt-2 flex flex-wrap items-center gap-1">
          <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full font-semibold">12</span>
          <span className="flex max-w-full items-center gap-1 rounded-md border border-sky-200 bg-sky-50/80 px-1.5 py-0.5 text-sky-800"><Flag className="h-2.5 w-2.5 shrink-0" />Feriado · Nossa Senhora Aparecida</span>
        </div>
        <div className="mt-1.5 rounded-md bg-primary px-2 py-1.5 text-primary-foreground">Revisar campanha</div>
        <p className="mt-2 text-muted-foreground">Data ao lado do dia quando couber; senão, abaixo. As tarefas permanecem visíveis.</p>
      </div>
    </PreviewGrid>
  );
}

function ReportSubtaskMetricsPreview() {
  return (
    <PreviewGrid label="Prévia do ranking com subtarefas atribuídas ao próprio responsável">
      <div className="rounded-xl border bg-background p-3 text-[10px] shadow-sm">
        <p className="font-semibold">Ranking da equipe</p>
        <div className="mt-3 rounded-lg border p-2">
          <p className="font-medium">Pessoa da equipe</p>
          <p className="mt-1 text-muted-foreground">3 entregas · 2 subtarefas</p>
          <div className="mt-2 flex gap-1">
            <span className="h-1.5 w-2/3 rounded-full bg-emerald-500" />
            <span className="h-1.5 w-1/3 rounded-full bg-amber-400" />
          </div>
        </div>
        <p className="mt-2 text-muted-foreground">A subtarefa conta para quem a recebeu.</p>
      </div>
      <div className="rounded-xl border bg-background p-3 text-[10px] shadow-sm">
        <p className="font-semibold">Resumo do período</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <span className="rounded-lg border p-2">Tarefas principais<br /><strong>4</strong></span>
          <span className="rounded-lg border p-2">Subtarefas concluídas/total<br /><strong>2/3</strong></span>
        </div>
        <p className="mt-2 text-muted-foreground">Prazo e conclusão próprios de cada atividade.</p>
      </div>
      <div className="rounded-xl border bg-background p-3 text-[10px] shadow-sm">
        <p className="flex items-center gap-1 font-semibold"><CalendarDays className="h-3 w-3" />Calendário · Tarefas</p>
        <div className="mt-3 rounded-lg border p-2">
          <p className="text-muted-foreground">Sex, 9 de outubro</p>
          <div className="mt-2 flex items-center justify-between rounded-md bg-primary px-2 py-1.5 text-primary-foreground">
            <span className="truncate">Revisar campanha</span>
            <span className="ml-2 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700" aria-label="Check verde para concluir a tarefa">
              <CheckCircle2 className="h-3.5 w-3.5" />
            </span>
          </div>
        </div>
        <p className="mt-2 text-muted-foreground">Passe o mouse no card para concluir.</p>
      </div>
    </PreviewGrid>
  );
}

function CrmPipelinePreview() {
  return (
    <div
      aria-label="Prévia do CRM com leads distribuídos por etapa"
      className="rounded-xl border bg-background p-3 shadow-sm"
    >
      <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold">
        <KanbanSquare className="h-3.5 w-3.5 text-primary" /> CRM · Pipeline
      </p>
      <div className="grid grid-cols-1 gap-1.5 text-[9px] sm:grid-cols-3">
        {[
          { label: "Novos Leads", color: "#3278d4", card: "Nova oportunidade" },
          { label: "Proposta Enviada", color: "#f06e43", card: "Projeto em análise" },
          { label: "Finalizados", color: "#208b43", card: "Contrato fechado" },
        ].map((stage) => (
          <div
            key={stage.label}
            className="min-h-20 rounded-md border bg-muted/30 p-1.5"
            style={{ borderTop: `2px solid ${stage.color}` }}
          >
            <p className="mb-2 font-semibold">{stage.label}</p>
            <div className="rounded border bg-background p-1.5 shadow-sm">{stage.card}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function CrmColumnsPreview() {
  return (
    <div
      aria-label="Prévia da edição do título e da cor de uma coluna do CRM"
      className="rounded-xl border bg-background p-3 shadow-sm"
    >
      <p className="mb-2 text-[11px] font-semibold">CRM · Editar coluna</p>
      <div className="rounded-lg border p-2.5 text-[10px]">
        <p className="mb-2 text-muted-foreground">Título da coluna</p>
        <div className="rounded border px-2 py-1.5 font-medium">Proposta Enviada</div>
        <p className="mb-2 mt-3 text-muted-foreground">Cor da coluna</p>
        <div className="flex items-center gap-2">
          <span className="h-6 w-8 rounded border" style={{ backgroundColor: "#f06e43" }} />
          <span>#F06E43</span>
        </div>
        <div className="mt-3 rounded-md bg-primary px-2 py-1.5 text-center font-medium text-primary-foreground">
          Salvar coluna
        </div>
      </div>
    </div>
  );
}

function CrmCompanyPreview() {
  return (
    <div
      aria-label="Prévia das duas formas de informar uma empresa no lead"
      className="rounded-xl border bg-background p-3 shadow-sm"
    >
      <p className="mb-2 text-[11px] font-semibold">Novo lead · Empresa</p>
      <div className="flex flex-wrap gap-1.5 text-[9px]">
        <span className="rounded-md bg-primary px-2 py-1 text-primary-foreground">
          Empresa cadastrada
        </span>
        <span className="rounded-md border px-2 py-1">Somente o nome</span>
      </div>
      <div className="mt-2 rounded-md border p-2 text-[9px]">
        <p className="text-muted-foreground">Selecionar cliente do TaskFlow</p>
        <p className="mt-1 font-medium">Empresa exemplo ▾</p>
      </div>
      <p className="mt-2 text-[9px] text-muted-foreground">
        Ou informe apenas o nome, sem criar um cadastro.
      </p>
    </div>
  );
}

function CrmCompanyLabelsPreview() {
  return (
    <div
      aria-label="Prévia dos novos rótulos de empresa no lead"
      className="rounded-xl border bg-background p-3 shadow-sm"
    >
      <p className="mb-2 text-[11px] font-semibold">Lead · Empresa</p>
      <div className="flex flex-wrap gap-1.5 text-[9px]">
        <span className="rounded-md bg-primary px-2 py-1 text-primary-foreground">
          Empresa cadastrada
        </span>
        <span className="rounded-md border px-2 py-1">Sem cadastro</span>
      </div>
      <div className="mt-2 rounded-md border p-2 text-[9px]">
        <p className="text-muted-foreground">Selecionar cliente cadastrado</p>
        <p className="mt-1 font-medium">Selecione uma empresa cadastrada ▾</p>
      </div>
    </div>
  );
}

function CrmWithoutContactPreview() {
  return (
    <PreviewGrid label="Prévia do cartão e do formulário de lead sem campo de contato separado">
      <div className="rounded-xl border bg-background p-3 text-[10px] shadow-sm">
        <p className="font-semibold">Lead de exemplo</p>
        <p className="mt-1 text-muted-foreground">Empresa exemplo</p>
        <p className="mt-3 text-muted-foreground">(11) 99999-9999</p>
        <p className="mt-1 text-muted-foreground">equipe@exemplo.com</p>
      </div>
      <div className="rounded-xl border bg-background p-3 text-[10px] shadow-sm">
        <p className="font-semibold">Editar lead</p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <span className="rounded border px-2 py-1.5">E-mail</span>
          <span className="rounded border px-2 py-1.5">Telefone</span>
        </div>
      </div>
    </PreviewGrid>
  );
}

function CrmAvatarAlignedPreview() {
  return (
    <div
      aria-label="Prévia da inicial centralizada ao lado do título e da empresa no cartão do CRM"
      className="rounded-xl border bg-background p-3 shadow-sm"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-500 text-[10px] font-bold text-white">
            V
          </span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold">Lead de exemplo</p>
            <p className="mt-0.5 truncate text-[10px] text-muted-foreground">Empresa exemplo</p>
          </div>
        </div>
        <span className="rounded-md border p-1.5">
          <Pencil className="h-3 w-3" />
        </span>
      </div>
    </div>
  );
}

function PermissionNavOrderPreview() {
  return (
    <div
      aria-label="Prévia das permissões organizadas na ordem da barra lateral"
      className="rounded-xl border bg-background p-3 shadow-sm"
    >
      <p className="mb-2 text-[11px] font-semibold">Acessos do sistema</p>
      <div className="grid grid-cols-1 gap-1.5 text-[9px] sm:grid-cols-2">
        {[
          "Mural",
          "Dashboard",
          "Minhas Tarefas",
          "Conversas",
          "Obrigações",
          "Reuniões",
          "Clientes",
          "CRM",
        ].map((label) => (
          <span key={label} className="flex items-center gap-1.5 rounded-md border px-2 py-1">
            <CheckCircle2 className="h-3 w-3 shrink-0 text-primary" />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

function PermissionSavePreview() {
  return (
    <div
      aria-label="Prévia dos acessos de Reuniões e CRM mantidos após salvar"
      className="rounded-xl border bg-background p-3 shadow-sm"
    >
      <p className="mb-2 text-[11px] font-semibold">Definir acessos</p>
      <div className="grid grid-cols-1 gap-1.5 text-[10px] sm:grid-cols-2">
        {["Reuniões", "CRM"].map((label) => (
          <span key={label} className="flex items-center gap-1.5 rounded-md border px-2 py-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-primary" />
            {label}
          </span>
        ))}
      </div>
      <p className="mt-2 text-[9px] text-muted-foreground">Acessos mantidos após salvar</p>
    </div>
  );
}

function MeetingAutoCompletePreview() {
  return (
    <div
      aria-label="Prévia da reunião encerrada após concluir todos os itens e tarefas"
      className="rounded-xl border bg-background p-3 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold">Reunião de exemplo</p>
        <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[9px] font-medium text-primary">
          Encerrada
        </span>
      </div>
      <div className="mt-2 space-y-1 text-[9px]">
        <p className="flex items-center gap-1.5">
          <CheckCircle2 className="h-3 w-3 text-primary" /> Pauta concluída
        </p>
        <p className="flex items-center gap-1.5">
          <CheckCircle2 className="h-3 w-3 text-primary" /> Tarefa vinculada concluída
        </p>
      </div>
    </div>
  );
}

function MeetingEmptyClosePreview() {
  return (
    <div
      aria-label="Prévia da opção para encerrar uma reunião sem pauta"
      className="rounded-xl border bg-background p-3 shadow-sm"
    >
      <p className="text-[11px] font-semibold">Reunião de exemplo</p>
      <div className="mt-2 rounded-lg border bg-muted/20 px-3 py-4 text-center text-[10px] text-muted-foreground">
        Nenhum item na pauta desta reunião.
      </div>
      <div className="mt-2 flex justify-end">
        <span className="flex items-center gap-1 rounded-md bg-primary px-2 py-1 text-[9px] font-medium text-primary-foreground">
          <CheckCircle2 className="h-3 w-3" /> Encerrar sem pauta
        </span>
      </div>
    </div>
  );
}

function AssignmentPopupReadPreview() {
  return (
    <PreviewGrid label="Prévia dos avisos de atribuição com um ou vários pop-ups">
      <div className="rounded-xl border bg-background p-3 shadow-sm">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold">
          <Bell className="h-3.5 w-3.5 text-primary" />
          Nova tarefa atribuída
        </p>
        <p className="mt-3 text-[10px] text-muted-foreground">Uma notificação pendente</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px]">
          <span className="rounded-md border px-2 py-1 font-medium">Marcar como lido</span>
          <span className="rounded-md bg-primary px-2 py-1 font-medium text-primary-foreground">
            Ver tarefa
          </span>
        </div>
      </div>
      <div className="rounded-xl border bg-background p-3 shadow-sm">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold">
          <Bell className="h-3.5 w-3.5 text-primary" />
          Avisos na fila
        </p>
        <p className="mt-3 text-[10px] text-muted-foreground">3 notificações pendentes</p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px]">
          <span className="rounded-md border px-2 py-1 font-medium">Marcar todos como lidos</span>
          <span className="rounded-md bg-primary px-2 py-1 font-medium text-primary-foreground">
            Ver tarefa
          </span>
        </div>
      </div>
    </PreviewGrid>
  );
}

function SubtaskParticipationPreview() {
  return (
    <PreviewGrid label="Prévia da subtarefa concluída no calendário, Kanban e lista">
      <div className="overflow-hidden rounded-xl border bg-background shadow-sm">
        <div className="flex items-center gap-1.5 border-b px-3 py-2 text-[10px] font-semibold">
          <CalendarDays className="h-3.5 w-3.5 text-primary" /> Calendário · Semana e mês
        </div>
        <div className="grid grid-cols-3 divide-x p-2">
          <div className="min-h-24 p-1 text-[9px] text-muted-foreground">8 out</div>
          <div className="min-h-24 p-1 text-[9px]">
            <p className="text-muted-foreground">9 out</p>
            <div className="mt-2 rounded-md border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200">
              <p className="flex items-center gap-1 font-medium line-through">
                <CheckCircle2 className="h-3 w-3 shrink-0" /> Revisar texto
              </p>
              <p className="mt-1 text-[8px] opacity-75">Subtarefa de Preparar campanha</p>
            </div>
          </div>
          <div className="min-h-24 p-1 text-[9px] text-muted-foreground">10 out</div>
        </div>
        <p className="border-t px-3 py-2 text-[9px] text-muted-foreground">
          A subtarefa fica no dia dela.
        </p>
      </div>
      <div className="rounded-xl border bg-background p-3 shadow-sm">
        <p className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5" /> Kanban · Concluídas
        </p>
        <div className="mt-3 rounded-lg border border-emerald-200 p-2.5">
          <p className="text-[9px] font-semibold uppercase text-emerald-700">Subtarefa concluída</p>
          <p className="mt-1 text-[11px] line-through">Revisar texto</p>
          <p className="mt-1 text-[9px] text-muted-foreground">Na tarefa: Preparar campanha</p>
        </div>
      </div>
      <div className="rounded-xl border bg-background p-3 shadow-sm">
        <p className="text-[10px] font-semibold">Lista · Concluídas</p>
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-emerald-200 p-2 text-[10px]">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
          <span className="line-through">Revisar texto</span>
          <span className="ml-auto rounded border border-emerald-200 px-1 text-emerald-700">
            Concluída
          </span>
        </div>
      </div>
    </PreviewGrid>
  );
}

function UpdateRetryPreview() {
  return (
    <div
      aria-label="Prévia da atualização que acompanha a substituição do serviço de instalação"
      className="rounded-xl border bg-background p-3 shadow-sm"
    >
      <p className="text-[11px] font-semibold">Novas atualizações</p>
      <div className="mt-3 space-y-2 rounded-lg border p-2.5 text-[10px]">
        <div className="flex items-center gap-1.5 text-muted-foreground">
          <RefreshCw className="h-3.5 w-3.5" />
          Instalando nova versão…
        </div>
        <div className="rounded-md bg-primary/5 px-2 py-1.5 text-primary">
          Serviço substituído → acompanhando a nova instalação
        </div>
        <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Versão ativada → recarregar página
        </div>
      </div>
    </div>
  );
}

function UpdateOneClickPreview() {
  return (
    <div
      aria-label="Prévia de várias novidades acumuladas carregadas em uma atualização"
      className="rounded-xl border bg-background p-3 shadow-sm"
    >
      <p className="text-[11px] font-semibold">Novas atualizações</p>
      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[10px]">
        <span className="rounded-md border px-2 py-1">3 novidades acumuladas</span>
        <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
        <span className="rounded-md bg-primary px-2 py-1 font-medium text-primary-foreground">
          Atualizar agora
        </span>
      </div>
      <div className="mt-3 rounded-lg border p-2.5 text-[10px]">
        <p className="flex items-center gap-1.5 text-muted-foreground">
          <RefreshCw className="h-3 w-3" /> Versão mais recente assumindo esta aba…
        </p>
        <p className="mt-2 flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="h-3 w-3" /> 3 novidades disponíveis após recarregar
        </p>
      </div>
    </div>
  );
}

function TaskDescriptionPreview() {
  return (
    <div
      className="overflow-hidden rounded-xl border bg-slate-50 shadow-sm dark:border-slate-800 dark:bg-slate-950"
      aria-label="Prévia do novo campo de prints na descrição"
    >
      <div className="flex items-center gap-2 border-b bg-white px-3 py-2 dark:bg-slate-900">
        <span className="h-2 w-2 rounded-full bg-rose-400" />
        <span className="h-2 w-2 rounded-full bg-amber-400" />
        <span className="h-2 w-2 rounded-full bg-emerald-400" />
        <span className="ml-1 text-[10px] font-semibold text-slate-500">Nova tarefa</span>
      </div>
      <div className="space-y-2.5 p-3">
        <div className="rounded-md border bg-white px-2.5 py-2 dark:bg-slate-900">
          <span className="text-[9px] font-medium text-slate-500">Título</span>
          <div className="mt-1 h-2 w-2/5 rounded bg-slate-300 dark:bg-slate-700" />
        </div>
        <div className="rounded-md border-2 border-primary/40 bg-white p-2.5 shadow-sm dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-semibold text-slate-700 dark:text-slate-200">
              Descrição
            </span>
            <span className="rounded bg-primary px-1.5 py-0.5 text-[8px] font-semibold text-primary-foreground">
              NOVO
            </span>
          </div>
          <div className="mt-1.5 rounded border border-dashed border-slate-300 bg-slate-50 p-2 text-[9px] text-slate-400 dark:border-slate-700 dark:bg-slate-950">
            <p>Escreva aqui e cole um print com ⌘V</p>
            <div className="mt-1.5 flex items-center gap-2 rounded border border-slate-200 bg-white p-1.5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex h-8 w-10 shrink-0 items-center justify-center rounded bg-gradient-to-br from-sky-200 to-indigo-300">
                <ImagePlus className="h-3.5 w-3.5 text-indigo-700" />
              </div>
              <p className="text-[8px] text-slate-500">
                Print colado — será organizado em Arquivos ao salvar
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function DashboardUpdatePreview() {
  return (
    <div
      className="overflow-hidden rounded-xl border bg-slate-50 shadow-sm dark:border-slate-800 dark:bg-slate-950"
      aria-label="Prévia da atualização anterior do Dashboard"
    >
      <div className="flex items-center gap-2 border-b bg-white px-3 py-2 dark:bg-slate-900">
        <LayoutDashboard className="h-3.5 w-3.5 text-primary" />
        <span className="text-[10px] font-semibold text-slate-500">Dashboard TaskFlow</span>
      </div>
      <div className="grid grid-cols-3 gap-2 p-3">
        {[
          ["Tarefas", "bg-blue-100"],
          ["Pendentes", "bg-amber-100"],
          ["Concluídas", "bg-emerald-100"],
        ].map(([label, color]) => (
          <div key={label} className={`rounded-lg ${color} p-2`}>
            <p className="text-[8px] font-medium text-slate-500">{label}</p>
            <div className="mt-1.5 h-3 w-1/3 rounded bg-slate-700/70" />
          </div>
        ))}
      </div>
      <div className="mx-3 mb-3 space-y-1.5 rounded-lg border bg-white p-2 dark:bg-slate-900">
        <div className="h-2 w-1/3 rounded bg-slate-300 dark:bg-slate-700" />
        <div className="flex items-center justify-between rounded bg-slate-100 px-2 py-1.5 text-[8px] text-slate-500 dark:bg-slate-800">
          <span>Cliente com mais atividades</span>
          <MousePointer2 className="h-3 w-3 text-primary" />
        </div>
        <div className="flex items-center justify-between rounded bg-slate-100 px-2 py-1.5 text-[8px] text-slate-500 dark:bg-slate-800">
          <span>Distribuição da equipe</span>
          <MousePointer2 className="h-3 w-3 text-primary" />
        </div>
      </div>
    </div>
  );
}

function TaskLinksCalendarPreview() {
  return (
    <PreviewGrid label="Prévia dos links clicáveis e do calendário com tarefas principais">
      <div className="overflow-hidden rounded-xl border bg-slate-50 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="flex items-center gap-2 border-b bg-white px-3 py-2 dark:bg-slate-900">
          <Link2 className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-semibold text-slate-500">
            Links nas tarefas e conversas
          </span>
        </div>
        <div className="space-y-3 p-3">
          <div className="rounded-lg border bg-white p-3 dark:bg-slate-900">
            <p className="text-[10px] font-semibold">Campanha de outubro</p>
            <p className="mt-1 text-[9px] text-slate-500">Confira o briefing:</p>
            <span className="mt-1 inline-flex items-center gap-1 text-[10px] text-primary underline underline-offset-2">
              example.com/briefing <MousePointer2 className="h-3 w-3" />
            </span>
          </div>
          <div className="ml-5 rounded-xl bg-primary p-3 text-primary-foreground">
            <p className="text-[9px]">Material para revisar:</p>
            <span className="text-[10px] underline underline-offset-2">example.com/material</span>
          </div>
          <p className="text-[9px] text-slate-500">Um clique abre o link em outra aba.</p>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border bg-slate-50 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="flex items-center gap-2 border-b bg-white px-3 py-2 dark:bg-slate-900">
          <CalendarDays className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-semibold text-slate-500">Calendário de tarefas</span>
        </div>
        <div className="p-3">
          <div className="grid grid-cols-3 overflow-hidden rounded-lg border bg-white text-[9px] dark:bg-slate-900">
            {["Seg", "Ter", "Qua"].map((day, index) => (
              <div key={day} className="min-h-28 border-r last:border-r-0">
                <p className="border-b bg-slate-100 p-1.5 text-center text-slate-500 dark:bg-slate-800">
                  {day}
                </p>
                <p className="px-2 pt-2 text-slate-500">{5 + index}</p>
                {index === 1 ? (
                  <div className="mx-1 mt-2 rounded-md border border-emerald-300 bg-emerald-100 p-1.5 text-[8px] font-semibold text-emerald-900">
                    Campanha
                  </div>
                ) : null}
              </div>
            ))}
          </div>
          <div className="mt-3 rounded-lg border border-dashed p-2 text-[9px] text-slate-500">
            Abra a tarefa para ver Vídeo, Story e as demais subtarefas.
          </div>
        </div>
      </div>
    </PreviewGrid>
  );
}

function CalendarReschedulePreview() {
  return (
    <PreviewGrid label="Prévia do arraste de tarefas com justificativa">
      <div className="overflow-hidden rounded-xl border bg-slate-50 shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="flex items-center gap-2 border-b bg-white px-3 py-2 dark:bg-slate-900">
          <CalendarDays className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] font-semibold text-slate-500">
            Calendário · Semana e mês
          </span>
        </div>
        <div className="p-3">
          <div className="grid grid-cols-3 overflow-hidden rounded-lg border bg-white text-[9px] dark:bg-slate-900">
            {["Qua", "Qui", "Sex"].map((day, index) => (
              <div
                key={day}
                className={`min-h-32 border-r last:border-r-0 ${index === 2 ? "bg-primary/[0.06] ring-2 ring-inset ring-primary/40" : ""}`}
              >
                <p className="border-b bg-slate-100 p-1.5 text-center text-slate-500 dark:bg-slate-800">
                  {day}
                </p>
                <p className="px-2 pt-2 text-slate-500">{7 + index}</p>
                {index === 0 ? (
                  <div className="mx-1 mt-2 rounded-md border border-dashed border-primary/30 p-1.5 text-[8px] text-slate-400">
                    Campanha
                  </div>
                ) : null}
                {index === 1 ? <ArrowRight className="mx-auto mt-3 h-4 w-4 text-primary" /> : null}
                {index === 2 ? (
                  <div className="mx-1 mt-2 flex items-center gap-1 rounded-md bg-primary p-1.5 text-[8px] font-semibold text-primary-foreground">
                    Campanha
                    <MousePointer2 className="h-3 w-3 shrink-0" />
                  </div>
                ) : null}
              </div>
            ))}
          </div>
          <p className="mt-3 text-[9px] text-slate-500">
            Arraste para escolher outro dia. A data ainda não foi salva.
          </p>
        </div>
      </div>
      <div className="flex items-center justify-center rounded-xl border bg-slate-100 p-3 dark:border-slate-800 dark:bg-slate-950">
        <div className="w-full rounded-xl border bg-background p-3 shadow-md">
          <p className="text-[11px] font-semibold">Alterar prazo</p>
          <p className="mt-1 text-[9px] text-muted-foreground">Campanha de outubro</p>
          <p className="mt-1 text-[9px] text-muted-foreground">07/10/2026 → 09/10/2026</p>
          <p className="mt-3 text-[9px] font-medium">
            Justificativa da alteração de prazo <span className="text-destructive">*</span>
          </p>
          <div className="mt-1 min-h-12 rounded-xl border bg-background p-2 text-[9px] text-muted-foreground">
            Cliente solicitou revisar o briefing.
          </div>
          <div className="mt-3 flex justify-end gap-2 text-[9px]">
            <span className="rounded-full border px-2.5 py-1">Cancelar</span>
            <span className="rounded-full bg-primary px-2.5 py-1 font-medium text-primary-foreground">
              Confirmar
            </span>
          </div>
          <p className="mt-2 text-[8px] text-muted-foreground">
            ESC cancela · Só muda após justificar e confirmar.
          </p>
        </div>
      </div>
    </PreviewGrid>
  );
}

function TaskEditPreview() {
  return (
    <div
      aria-label="Prévia do salvamento de descrições e prazos"
      className="rounded-xl border bg-background p-3 shadow-sm"
    >
      <p className="text-xs font-semibold">Revisar campanha</p>
      <div className="mt-3">
        <PreviewGrid>
          <div className="rounded-lg border p-3">
            <p className="text-[10px] text-muted-foreground">Descrição editada</p>
            <p className="mt-2 text-xs">Briefing revisado pela equipe.</p>
            <p className="mt-3 text-[10px] text-emerald-700 dark:text-emerald-400">
              Texto salvo e exibido na tarefa
            </p>
          </div>
          <div className="rounded-lg border p-3">
            <p className="text-[10px] text-muted-foreground">Prazo atualizado no calendário</p>
            <p className="mt-2 flex items-center gap-2 text-xs">
              <CalendarDays className="h-4 w-4" />
              13 de outubro
            </p>
            <p className="mt-3 text-[10px] text-muted-foreground">
              Preservado ao salvar somente a descrição
            </p>
          </div>
        </PreviewGrid>
      </div>
    </div>
  );
}

function CalendarSubtasksPreview() {
  return (
    <PreviewGrid label="Prévia das subtarefas e da atualização segura">
      <div
        aria-label="Prévia das subtarefas agrupadas abaixo da tarefa pai"
        className="rounded-xl border bg-background p-3 shadow-sm"
      >
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border bg-muted/40 px-2.5 py-1 text-[11px] font-medium">
          <span className="grid h-3.5 w-3.5 place-items-center rounded-sm bg-primary text-[9px] text-primary-foreground">
            ✓
          </span>
          Subtarefas
        </div>
        <div className="rounded-lg border p-3">
          <p className="mb-2 text-[10px] text-muted-foreground">13</p>
          <div className="rounded-md bg-primary px-2.5 py-2 text-xs font-semibold text-primary-foreground">
            Carrossel da campanha
          </div>
          <div className="ml-1 mt-1 space-y-1 border-l-2 border-primary/20 pl-2">
            {[
              { title: "Conteúdo", done: true },
              { title: "Legenda", done: true },
              { title: "Arte", done: false },
            ].map((row) => (
              <div
                key={row.title}
                className={`flex items-center gap-2 rounded-md border px-2 py-1.5 text-[11px] ${row.done ? "bg-emerald-50 text-muted-foreground dark:bg-emerald-950/20" : "bg-background"}`}
              >
                <span className={row.done ? "text-emerald-600" : "text-muted-foreground"}>
                  {row.done ? "✓" : "○"}
                </span>
                <span className={row.done ? "line-through" : ""}>{row.title}</span>
                <span className="ml-auto rounded-full bg-muted px-1.5 text-[8px] text-muted-foreground">
                  Equipe
                </span>
              </div>
            ))}
          </div>
        </div>
        <p className="mt-3 text-[10px] text-muted-foreground">
          Pai e subtarefas juntos. Abra a tarefa para consultar os prazos.
        </p>
      </div>
      <UpdateFlowPreview />
    </PreviewGrid>
  );
}

function CalendarSubtaskDatesPreview() {
  return (
    <PreviewGrid label="Prévia dos prazos das subtarefas e da colagem formatada">
      <div
        className="rounded-xl border bg-background p-3 shadow-sm"
        aria-label="Prévia da tarefa principal no dia 9 e da subtarefa com prazo próprio no dia 12"
      >
        <div className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold">
          <CalendarDays className="h-3.5 w-3.5 text-primary" /> Calendário · Subtarefas
        </div>
        <div className="grid grid-cols-2 gap-2 text-[10px]">
          <div className="rounded-lg border p-2">
            <p className="mb-1.5 font-medium text-muted-foreground">09 out</p>
            <div className="rounded bg-primary px-2 py-1.5 text-primary-foreground">
              Tarefa principal
            </div>
          </div>
          <div className="rounded-lg border p-2">
            <p className="mb-1.5 font-medium text-muted-foreground">12 out</p>
            <div className="rounded border border-l-[3px] border-l-primary px-2 py-1.5">
              <span className="block font-medium">Revisar conteúdo</span>
              <span className="text-[9px] text-muted-foreground">
                Subtarefa de Tarefa principal
              </span>
            </div>
          </div>
        </div>
      </div>
      <div
        className="rounded-xl border bg-background p-3 shadow-sm"
        aria-label="Prévia do texto formatado colado na descrição sem código HTML visível"
      >
        <p className="mb-2 text-[11px] font-semibold">Descrição · Colar texto</p>
        <div className="rounded-lg border p-2.5 text-[10px] leading-relaxed">
          <p>
            <strong>Texto em destaque</strong> permanece formatado.
          </p>
          <p>Parágrafos e pontuação ficam no texto, sem mostrar tags HTML.</p>
        </div>
      </div>
    </PreviewGrid>
  );
}

function UpdateShortcutPreview() {
  return (
    <PreviewGrid label="Prévia da atualização direta pela central de novidades">
      <div className="rounded-xl border bg-background p-3 shadow-sm">
        <p className="text-[11px] font-semibold">1. Abra as novidades</p>
        <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-2 text-[10px] text-primary-foreground">
          <Sparkles className="h-3 w-3" />
          Novas atualizações
          <MousePointer2 className="h-3 w-3" />
        </div>
        <p className="mt-3 text-[10px] text-muted-foreground">
          A versão publicada é verificada automaticamente ao abrir.
        </p>
      </div>
      <div className="rounded-xl border bg-background p-3 shadow-sm">
        <p className="text-[11px] font-semibold">2. Atualize quando quiser</p>
        <div className="mt-3 rounded-lg border p-2.5">
          <p className="text-[10px] font-medium">Novas atualizações</p>
          <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-1.5 text-[10px] text-primary-foreground">
            <RefreshCw className="h-3 w-3" />
            Atualizar agora
          </span>
        </div>
        <p className="mt-3 text-[10px] text-muted-foreground">
          Recarrega somente após seu clique e a nova versão estar pronta.
        </p>
      </div>
    </PreviewGrid>
  );
}

function UpdateFlowPreview() {
  return (
    <div
      aria-label="Prévia da verificação e ativação da nova versão"
      className="rounded-xl border bg-background p-3 shadow-sm"
    >
      <p className="flex items-center gap-1.5 text-[11px] font-semibold">
        <RefreshCw className="h-3.5 w-3.5" />
        Atualização segura
      </p>
      <div className="mt-3 space-y-2 rounded-lg border p-2.5 text-[10px]">
        <p className="text-muted-foreground">Nova versão disponível</p>
        <div className="flex items-center gap-1.5 rounded-lg bg-primary/5 p-2">
          <RefreshCw className="h-3 w-3" />
          Preparando a nova versão…
        </div>
        <div className="flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400">
          <CheckCircle2 className="h-3 w-3" />
          Pronta → Recarregar
        </div>
      </div>
      <p className="mt-3 text-[10px] text-muted-foreground">
        Verifique novamente quando precisar. Seus dados offline permanecem salvos.
      </p>
    </div>
  );
}

function TaskCardActivityPreview() {
  return (
    <PreviewGrid label="Prévia das aberturas, prioridades pessoais e criação pelo calendário">
      <div className="rounded-xl border bg-background p-3 shadow-sm">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold">
          <Eye className="h-3.5 w-3.5" />
          Aberturas do card
        </p>
        <div className="mt-3 rounded-lg border p-2 text-[10px]">
          <p className="font-medium">Pessoa da equipe</p>
          <p className="mt-1 text-muted-foreground">Primeira: 08/10 às 09:12</p>
          <p className="text-muted-foreground">Última: 08/10 às 14:35</p>
        </div>
        <p className="mt-2 text-[10px] text-muted-foreground">
          Outro participante · Ainda não abriu
        </p>
      </div>
      <div className="rounded-xl border bg-background p-3 shadow-sm">
        <p className="inline-flex items-center gap-1.5 rounded-full border bg-muted px-2 py-1 text-[11px] font-semibold">
          <Pin className="h-3.5 w-3.5" />
          Fixadas
        </p>
        <div className="mt-3 rounded-lg border p-2">
          <p className="text-[10px] text-muted-foreground">12 de outubro</p>
          <div className="relative mt-2 rounded-md bg-primary p-2 text-[10px] text-primary-foreground">
            <CalendarTaskPin />
            Retomar briefing
          </div>
        </div>
        <p className="mt-3 text-[10px] text-muted-foreground">Botão direito → Fixar tarefa</p>
      </div>
      <div className="rounded-xl border bg-background p-3 shadow-sm">
        <p className="flex items-center gap-1.5 text-[11px] font-semibold">
          <CalendarDays className="h-3.5 w-3.5" />
          Criar no dia
        </p>
        <div className="mt-3 rounded-lg border p-2 text-[10px]">
          <p>12 de outubro</p>
          <div className="mt-2 flex items-center gap-1 rounded-md border bg-muted/50 p-2">
            <Plus className="h-3 w-3" />
            Nova tarefa
          </div>
        </div>
        <p className="mt-3 text-[10px] text-muted-foreground">Botão direito → Prazo preenchido</p>
      </div>
    </PreviewGrid>
  );
}

function MagalhaesBrandPreview() {
  return <PreviewGrid label="Identidade da Magalhães Advocacia"><div className="rounded-xl bg-[#501618] p-4 text-[#ddbc70]"><BrandLogo className="mx-auto h-24 w-48" /><p className="text-center text-xs">Gestão do escritório</p></div><div className="rounded-xl border p-4 text-xs"><strong>Magalhães Advocacia</strong><div className="mt-3 flex gap-2"><span className="rounded bg-primary px-3 py-2 text-primary-foreground">Tarefas</span><span className="rounded bg-muted px-3 py-2">Clientes</span></div><p className="mt-4 text-muted-foreground">Ambiente exclusivo do escritório</p></div></PreviewGrid>;
}

function MagalhaesLocalPreview() {
  return <PreviewGrid label="Ambiente local de testes da Magalhães"><div className="rounded-xl border bg-background p-4 text-xs"><strong>Ambiente local de testes</strong><p className="mt-2 text-muted-foreground">Banco exclusivo neste Mac</p><div className="mt-3 rounded bg-primary px-3 py-2 text-primary-foreground">Administrador local conectado</div></div><div className="rounded-xl border p-4 text-xs"><strong>Cadastros de teste</strong><div className="mt-3 space-y-2"><p className="rounded bg-muted p-2">Cliente de exemplo</p><p className="rounded bg-muted p-2">Tarefa de exemplo · Pendente</p></div><p className="mt-3 text-muted-foreground">Dados preservados ao reabrir</p></div></PreviewGrid>;
}

function MagalhaesNeonPreview() {
  return <PreviewGrid label="Prévia do acesso restrito ao banco online"><div className="rounded-xl border bg-background p-4 text-xs"><div className="flex items-center gap-2 font-semibold text-primary"><ShieldCheck className="h-5 w-5" /> Banco online Magalhães</div><div className="mt-3 grid grid-cols-2 gap-2"><div className="rounded-lg bg-primary/10 p-3">Administrador<br /><strong>Gerencia os convites</strong></div><div className="rounded-lg border p-3">Usuário convidado<br /><strong>Confirma o e-mail</strong></div></div><p className="mt-3 text-muted-foreground">Clientes, tarefas e anexos com acesso por usuário.</p></div></PreviewGrid>;
}

function MagalhaesPasswordPreview() {
  return <PreviewGrid label="Prévia da entrada com senha e acesso autorizado"><div className="mx-auto w-full max-w-xs rounded-xl border bg-background p-4 text-xs"><strong>Entrar</strong><div className="mt-3 rounded border p-2 text-muted-foreground">E-mail</div><div className="mt-2 rounded border p-2">••••••••</div><div className="mt-3 rounded bg-primary p-2 text-center text-primary-foreground">Entrar</div><p className="mt-3 flex gap-2 text-muted-foreground"><ShieldCheck className="h-4 w-4" /> Somente acessos autorizados</p></div></PreviewGrid>;
}
function MagalhaesDirectUsersPreview() {
  return <PreviewGrid label="Prévia da criação de usuários e troca da própria senha"><div className="rounded-xl border bg-background p-4 text-xs"><strong>Novo usuário</strong><div className="mt-3 space-y-2"><div className="rounded border p-2">Nome e e-mail</div><div className="rounded border p-2">Senha inicial · ••••••••</div><div className="rounded border p-2">Permissões selecionadas</div><div className="rounded bg-primary p-2 text-center text-primary-foreground">Criar acesso</div></div></div><div className="rounded-xl border bg-background p-4 text-xs"><strong>Personalizar · Redefinir senha</strong><p className="mt-3 rounded border p-2">Senha atual</p><p className="mt-2 rounded border p-2">Nova senha</p><p className="mt-2 rounded border p-2">Confirmar nova senha</p><div className="mt-3 rounded bg-primary/10 p-2 text-primary">Senha alterada pelo próprio usuário</div></div></PreviewGrid>;
}
function MagalhaesTaskNeonPreview() {
  return <PreviewGrid label="Prévia da criação de tarefa atribuída no Neon"><div className="mx-auto w-full max-w-xs rounded-xl border bg-background p-4 text-xs"><strong>Nova tarefa</strong><div className="mt-3 rounded border p-2">Revisar documento</div><div className="mt-2 rounded border p-2">Responsável · Usuário de exemplo</div><div className="mt-2 rounded border p-2">Prazo definido</div><div className="mt-3 flex items-center gap-2 rounded bg-primary/10 p-2 text-primary"><CheckCircle2 className="h-4 w-4" /> Tarefa salva no Neon</div></div></PreviewGrid>;
}
function MagalhaesClientSinglePreview() {
  return <PreviewGrid label="Prévia do cadastro único de cliente"><div className="mx-auto w-full max-w-sm rounded-xl border bg-background p-4 text-xs"><strong>Clientes ativos</strong><div className="mt-3 flex items-center gap-3 rounded-lg border p-3"><span className="h-8 w-8 rounded-full bg-primary" /><div><p className="font-semibold">Cliente de exemplo</p><p className="mt-1 text-muted-foreground">Um único cadastro</p></div><CheckCircle2 className="ml-auto h-5 w-5 text-primary" /></div><p className="mt-3 text-muted-foreground">Criar e editar sem gerar uma segunda cópia.</p></div></PreviewGrid>;
}
function MagalhaesActiveNavPreview() {
  return <PreviewGrid label="Prévia do menu lateral com clientes ativos"><div className="rounded-xl bg-primary p-4 text-xs text-primary-foreground"><strong>Clientes⌃</strong><div className="mt-3 space-y-2 border-l border-primary-foreground/30 pl-3"><p className="rounded bg-primary-foreground/10 p-2">Cliente de exemplo</p><p className="rounded bg-primary-foreground/10 p-2">Outro cliente ativo</p></div></div><div className="rounded-xl border bg-background p-4 text-xs"><strong>Clientes → Inativos</strong><p className="mt-3 rounded bg-muted p-2">Cadastros arquivados preservados</p><p className="mt-3 text-muted-foreground">Disponíveis para consulta e reativação.</p></div></PreviewGrid>;
}
function MagalhaesAllTasksPreview() {
  return <PreviewGrid label="Prévia dos cards dos clientes em Minhas Tarefas"><div className="rounded-xl border bg-background p-4 text-xs"><strong>Minhas Tarefas</strong><p className="mt-2 rounded bg-primary p-2 text-primary-foreground">Todas</p><div className="mt-3 rounded-lg border p-3"><strong>Regularização de imóvel</strong><p className="mt-2 text-muted-foreground">Cliente de exemplo</p><p className="mt-2">Descrição · Subtarefas · Conversa · Arquivos</p></div></div><div className="rounded-xl border bg-background p-4 text-xs"><strong>Documentos dentro do card</strong><p className="mt-3 rounded bg-muted p-2">Documento de exemplo.pdf</p><p className="mt-3 text-muted-foreground">Os cards sem responsável também aparecem para o administrador.</p></div></PreviewGrid>;
}
function MagalhaesClientFilesFastPreview() {
  return <PreviewGrid label="Prévia de documentos vinculados à tarefa e ao cliente"><div className="rounded-xl border bg-background p-4 text-xs"><strong>Tarefa · Revisar documentação</strong><p className="mt-2 text-muted-foreground">Cliente de exemplo</p><p className="mt-3 rounded border p-2">Documento.pdf · Abrir</p><p className="mt-3 text-muted-foreground">Carrega o documento escolhido.</p></div><div className="rounded-xl border bg-background p-4 text-xs"><strong>Cadastro do cliente → Anexos</strong><p className="mt-3 rounded border p-2">Documento.pdf · Abrir</p><p className="mt-3 text-primary">O mesmo arquivo, vinculado ao cliente.</p></div></PreviewGrid>;
}
function MagalhaesCleanDocumentsPreview() {
  return <PreviewGrid label="Prévia de anexos de trabalho separados do backup técnico"><div className="rounded-xl border bg-background p-4 text-xs"><strong>Tarefa e cliente · Anexos</strong><p className="mt-3 rounded border p-2">Contrato.pdf</p><p className="mt-2 rounded border p-2">Planta do imóvel.pdf</p><p className="mt-3 text-muted-foreground">Documentos para uso diário.</p></div><div className="rounded-xl border bg-muted p-4 text-xs"><strong>Backup privado da migração</strong><p className="mt-3 rounded border p-2">Exportação técnica do Trello</p><p className="mt-3 text-muted-foreground">Preservada fora da lista de anexos.</p></div></PreviewGrid>;
}
function MagalhaesProcessNavigationPreview() {
  return <PreviewGrid label="Prévia do menu Gestão de processos com o logo maior"><div className="rounded-xl bg-[#501618] p-3 text-[#ddbc70]"><BrandLogo className="mx-auto h-28 w-full max-w-60" /><p className="mt-3 rounded-full border border-current px-3 py-2 text-xs">Gestão de processos</p><p className="mt-2 px-3 text-xs">Clientes</p></div><div className="flex items-center justify-center rounded-xl bg-[#501618] p-4"><BrandLogo compact className="h-16 w-16" /></div></PreviewGrid>;
}
function CrmFreeColumnsPreview() {
  const columns = [
    ["Novos Leads", "#3278d4"],
    ["Triagem", "#0e9aa7"],
  ] as const;
  return (
    <PreviewGrid label="Prévia das colunas livres do CRM com Contrato fechado fixa no fim">
      <div className="rounded-xl border bg-background p-3 text-[10px]" data-crm-free-columns>
        <div className="grid grid-cols-4 gap-1.5">
          {columns.map(([label, color]) => (
            <div key={label} className="rounded-lg border bg-muted/30 p-1.5" style={{ borderTop: `3px solid ${color}` }}>
              <p className="flex items-center gap-0.5 font-semibold">
                <GripVertical className="h-3 w-3 text-muted-foreground" />
                {label}
              </p>
              <p className="mt-1 rounded bg-card px-1 py-1 shadow-sm">Lead de exemplo</p>
            </div>
          ))}
          <div className="grid place-items-center rounded-lg border-2 border-dashed p-1.5 text-center text-muted-foreground">
            <span className="flex items-center gap-0.5"><Plus className="h-3 w-3" /> Nova coluna</span>
          </div>
          <div className="rounded-lg border bg-muted/30 p-1.5" style={{ borderTop: "3px solid #208b43" }}>
            <p className="flex items-center gap-0.5 font-semibold">
              <Lock className="h-3 w-3 text-muted-foreground" />
              Contrato fechado
            </p>
            <p className="mt-1 text-muted-foreground">Fixa no fim</p>
          </div>
        </div>
      </div>
      <div className="rounded-xl border bg-background p-3 text-[10px]" data-crm-delete-column>
        <p className="font-semibold">Excluir a coluna “Triagem”?</p>
        <p className="mt-1 text-muted-foreground">Mover os leads para</p>
        <p className="mt-1 rounded border px-1.5 py-1">Novos Leads ▾</p>
        <p className="mt-2 text-muted-foreground">Nenhum lead é excluído.</p>
      </div>
      <div className="rounded-xl border bg-background p-3 text-[10px]" data-crm-lead-from-proposal>
        <p className="font-semibold">Lead de exemplo</p>
        <p className="mt-1 rounded border px-1.5 py-1">Proposta nº 12 · Visualizar · Aprovar · Gerar financeiro</p>
        <p className="mt-1 text-muted-foreground">Coluna no funil: Novos Leads ▾</p>
        <p className="mt-2 text-muted-foreground">O lead nasce da proposta.</p>
      </div>
    </PreviewGrid>
  );
}
function MagalhaesProposalTrashPreview() {
  return (
    <PreviewGrid label="Prévia da Lixeira de propostas ligada ao CRM">
      <div className="space-y-2 rounded-xl border bg-background p-3 text-[10px]" data-proposal-trash-flow>
        <p className="font-semibold">Excluir proposta ou lead</p>
        <p className="rounded border px-1.5 py-1">Proposta nº 12 · Cliente de exemplo</p>
        <p className="text-muted-foreground">↓ a proposta vai para a Lixeira e o lead sai do CRM</p>
        <p className="rounded border border-dashed px-1.5 py-1 text-muted-foreground">CRM · lead fora do funil</p>
      </div>
      <div className="space-y-2 rounded-xl border bg-background p-3 text-[10px]" data-proposal-trash-tab>
        <p className="flex gap-3 border-b pb-1 text-muted-foreground">
          <span>Tarefas</span>
          <span className="font-semibold text-primary">Propostas</span>
        </p>
        <div className="flex items-center justify-between gap-2 rounded border px-1.5 py-1">
          <span>Honorários de exemplo · R$ 2.500,00</span>
          <span className="flex items-center gap-1">
            <span className="inline-flex items-center gap-0.5 rounded border px-1 py-0.5"><RotateCcw className="h-3 w-3" /> Restaurar</span>
            <Trash2 className="h-3 w-3 text-destructive" />
          </span>
        </div>
        <p className="text-muted-foreground">Restaurar traz a proposta e o lead de volta.</p>
      </div>
    </PreviewGrid>
  );
}
function MagalhaesFinancePlanFilterPreview() {
  return (
    <PreviewGrid label="Prévia dos filtros de plano de contas e centro de custo em Lançamentos">
      <div className="space-y-2 rounded-xl border bg-background p-3 text-[10px]" data-finance-plan-filter>
        <p className="font-semibold">Plano de contas</p>
        <div className="rounded-lg border p-2">
          <p className="text-muted-foreground">Receitas</p>
          <p className="pl-2">Receitas de Serviços</p>
          <p className="pl-2">Receitas de Vendas</p>
          <p className="mt-1 text-muted-foreground">Despesas</p>
          <p className="rounded bg-primary/10 pl-2 font-semibold text-primary">Aluguel ✓</p>
          <p className="pl-2">Energia Elétrica</p>
        </div>
        <p className="text-muted-foreground">Contas a receber → Contas a pagar</p>
      </div>
      <div className="space-y-2 rounded-xl border bg-background p-3 text-[10px]" data-finance-center-filter>
        <p className="font-semibold">Centro de custo</p>
        <div className="space-y-0.5 rounded-lg border p-2">
          <p>Todos os centros</p>
          <p>Centro de exemplo A</p>
          <p>Centro de exemplo B</p>
        </div>
        <p className="rounded border px-1.5 py-1 text-muted-foreground">Buscar lançamento, cliente ou processo</p>
      </div>
    </PreviewGrid>
  );
}
function MagalhaesFinanceScrollFixPreview() {
  return (
    <PreviewGrid label="Prévia do Financeiro desenhado por inteiro ao rolar, do nome longo de cliente cortado e da lista curta de fornecedores">
      <div className="space-y-1.5 rounded-xl border bg-background p-2 text-[10px] text-muted-foreground" data-finance-scroll-before>
        <p className="font-semibold text-foreground">Antes</p>
        <div className="flex h-12 items-end gap-1 rounded border p-1.5">
          {[70, 30, 45, 50, 85, 55].map((h, i) => (
            <span key={i} className="w-2 rounded-sm bg-emerald-600/80" style={{ height: `${h}%` }} />
          ))}
        </div>
        <div className="grid h-16 place-items-center rounded border border-dashed">área em branco</div>
      </div>
      <div className="space-y-1.5 rounded-xl border bg-background p-2 text-[10px]" data-finance-scroll-after>
        <div className="flex items-center justify-between border-b bg-background pb-1">
          <p className="font-semibold">Financeiro</p>
          <span className="rounded bg-primary px-1.5 py-0.5 text-primary-foreground">+ Nova receita</span>
        </div>
        <div className="flex h-12 items-end gap-1 rounded border p-1.5">
          {[70, 30, 45, 50, 85, 55].map((h, i) => (
            <span key={i} className="w-2 rounded-sm bg-emerald-600/80" style={{ height: `${h}%` }} />
          ))}
        </div>
        <div className="grid grid-cols-2 gap-1">
          <p className="rounded border p-1">A receber<br /><b className="tabular-nums">R$ 12.400,00</b></p>
          <p className="rounded border p-1">A pagar<br /><b className="tabular-nums">R$ 3.680,00</b></p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-1.5 rounded-xl border bg-background p-2 text-[10px] col-[1/-1]" data-finance-long-client>
        <p className="min-w-0">
          Cliente
          <span className="mt-0.5 block truncate rounded border px-1.5 py-1">CLIENTE DE EXEMPLO COM NOME MUITO LONGO E SÓCIOS LTDA</span>
        </p>
        <p className="min-w-0">
          Processo
          <span className="mt-0.5 block truncate rounded border px-1.5 py-1 text-muted-foreground">Sem processo vinculado</span>
        </p>
      </div>
      <div className="rounded-xl border bg-background p-2 text-[10px] col-[1/-1]" data-finance-supplier-suggest>
        <p>Fornecedor</p>
        <p className="mt-0.5 rounded-full border px-2 py-1">tri</p>
        <div className="mt-1 rounded-md border bg-popover p-1 shadow-md">
          {["Tribunal de exemplo", "Distribuidora Triunfo"].map((name, index) => (
            <p key={name} className={`rounded px-1.5 py-1 ${index === 0 ? "bg-muted" : ""}`}>{name}</p>
          ))}
        </div>
      </div>
    </PreviewGrid>
  );
}
function MagalhaesFinanceShortcutsPreview() {
  const key = (label: string) => (
    <kbd className="inline-grid h-7 min-w-7 place-items-center rounded-md border border-b-[3px] bg-background px-1.5 text-xs font-semibold shadow-sm">
      {label}
    </kbd>
  );
  return (
    <PreviewGrid label="Prévia do topo fixo do Financeiro e dos atalhos R e D">
      <div className="overflow-hidden rounded-xl border bg-background text-[10px]" data-finance-sticky-header>
        <div className="space-y-1.5 border-b bg-card/90 p-2 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-semibold">Financeiro</p>
            <div className="flex gap-1">
              <span className="rounded border px-1.5 py-1">+ Nova despesa <b className="opacity-60">D</b></span>
              <span className="rounded bg-primary px-1.5 py-1 text-primary-foreground">+ Nova receita <b className="opacity-70">R</b></span>
            </div>
          </div>
          <div className="flex gap-1 text-muted-foreground">
            <span>Painel</span>
            <span className="rounded bg-background px-1 font-semibold text-foreground shadow-sm">Lançamentos</span>
            <span>Contas e extratos</span>
          </div>
        </div>
        <div className="space-y-1 p-2 text-muted-foreground">
          {["Honorários · Cliente de exemplo", "Aluguel do escritório", "Assessoria mensal · Exemplo", "Custas processuais"].map((row, index) => (
            <p key={row} className="flex justify-between rounded border px-1.5 py-1">
              <span>{row}</span>
              <span className="tabular-nums">{["2.500,00", "3.200,00", "1.500,00", "480,00"][index]}</span>
            </p>
          ))}
          <p className="text-center">↓ a lista rola, o topo fica</p>
        </div>
      </div>
      <div className="flex flex-col justify-center gap-3 rounded-xl border bg-background p-4 text-[11px]" data-finance-shortcut-keys>
        <p className="flex items-center gap-2">{key("R")} abre Nova receita</p>
        <p className="flex items-center gap-2">{key("D")} abre Nova despesa</p>
        <p className="text-muted-foreground">Em qualquer aba do Financeiro. Não dispara enquanto você digita ou com uma janela aberta.</p>
      </div>
    </PreviewGrid>
  );
}
function ClaudeReadsScannedFilesPreview() {
  const sources = ["Card", "Subtarefa", "Conversa", "Arquivos do cliente"];
  return (
    <PreviewGrid label="Prévia do Claude lendo um PDF escaneado e os anexos de subtarefas e da conversa">
      <div className="rounded-xl border bg-background p-3 text-[10px]" data-claude-scanned-pdf>
        <p className="flex items-center gap-1.5 font-semibold">
          <FileText className="h-3.5 w-3.5 text-primary" />
          Procuração de exemplo.pdf · 2 páginas
        </p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {[1, 2].map((page) => (
            <div key={page} className="rounded-md border bg-[#f6f3e8] p-1.5 shadow-sm">
              <div className="space-y-1">
                <span className="block h-1 w-2/3 rounded bg-[#4a3b36]/70" />
                {[0, 1, 2, 3, 4].map((line) => (
                  <span key={line} className="block h-0.5 rounded bg-[#4a3b36]/40" style={{ width: `${92 - line * 9}%` }} />
                ))}
              </div>
              <p className="mt-1.5 flex items-center gap-1 text-[9px] text-muted-foreground">
                <ImagePlus className="h-3 w-3" /> Página {page} · imagem
              </p>
            </div>
          ))}
        </div>
        <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-primary/5 p-2">
          <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-primary" />
          Claude: “É uma procuração de exemplo, lavrada em 1988, que nomeia um procurador para vender o lote 28.”
        </p>
      </div>
      <div className="rounded-xl border bg-background p-3 text-[10px]" data-claude-attachment-sources>
        <p className="font-semibold">Anexos que o Claude lê</p>
        <div className="mt-2 space-y-1">
          {sources.map((source) => (
            <p key={source} className="flex items-center gap-1.5 rounded border px-2 py-1">
              <Paperclip className="h-3 w-3 text-primary" />
              {source}
              <CheckCircle2 className="ml-auto h-3 w-3 text-primary" />
            </p>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {["PDF escaneado", "ZIP", "até 15 MB"].map((label) => (
            <span key={label} className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">
              {label}
            </span>
          ))}
        </div>
      </div>
    </PreviewGrid>
  );
}
function ClaudeConnectDocumentsPreview() {
  const formats = ["PDF", "Word", "Excel", "JPG/PNG", "KMZ"];
  return <PreviewGrid label="Prévia do botão Conectar meu Claude e dos anexos lidos pelo Claude"><div className="rounded-xl bg-gradient-to-r from-[#601b22] to-[#3e0f15] p-4 text-[11px] text-[#f4e5cd] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)]" data-claude-connect-cta><p className="flex items-center gap-1.5 font-semibold"><Sparkles className="h-3.5 w-3.5 text-[#ddbc70]" />O seu Claude ainda não está conectado</p><p className="mt-1 opacity-75">Você entra com o seu próprio login do TaskFlow.</p><span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#ddbc70] px-3 py-1.5 font-semibold text-[#381012]"><Sparkles className="h-3 w-3" />Conectar meu Claude</span><p className="mt-3 rounded-lg bg-white/10 px-2 py-1.5">1. Adicionar conector personalizado · 2. Colar o endereço · 3. Permitir</p></div><div className="rounded-xl border bg-background p-4 text-[11px]" data-claude-reads-attachments><p className="font-semibold">Claude lendo os anexos do card</p><div className="mt-2 flex flex-wrap gap-1">{formats.map((format) => <span key={format} className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">{format}</span>)}</div><p className="mt-3 rounded-lg border p-2 text-muted-foreground">Mapa KMZ · Área de exemplo: polígono com 24 vértices, área aproximada de 60,50 ha.</p><p className="mt-2 rounded-lg border p-2 text-muted-foreground">PDF, 3 páginas · Memorando de exemplo: texto de todas as páginas.</p></div></PreviewGrid>;
}
function MagalhaesTopGlassNavPreview() {
  const icons = [LayoutDashboard, KanbanSquare, CalendarDays, Bell, Megaphone];
  return <PreviewGrid label="Prévia do menu superior em vidro vinho e da Gestão de processos com mais espaço"><div className="overflow-hidden rounded-xl border bg-[#fbf8f5] text-[10px] text-[#301b1d] shadow-sm" data-top-glass-nav><div className="flex items-center gap-1.5 bg-gradient-to-r from-[#601b22] via-[#3e0f15] to-[#6c222b] px-2 py-1.5 text-[#f4e5cd] shadow-[inset_0_1px_0_rgba(255,255,255,0.18)]"><BrandWordmark className="h-7" /><span className="flex items-center gap-1 rounded-full bg-white/15 px-2 py-1 font-medium shadow-[inset_0_0_0_1px_rgba(221,188,112,0.5)]" data-top-nav-active><ListTodo className="h-3 w-3 text-[#ddbc70]" />Gestão de processos</span>{icons.map((Icon, index) => <span key={index} className="grid h-5 w-5 place-items-center opacity-75"><Icon className="h-3 w-3" /></span>)}<span className="ml-auto grid h-5 w-5 place-items-center rounded-full bg-[#ddbc70] text-[8px] font-bold text-[#381012]">MA</span></div><div className="flex items-center gap-1.5 border-b px-2 py-1"><span className="flex-1 rounded-full border bg-white px-2 py-0.5 text-muted-foreground">Buscar tarefa…</span><span className="flex rounded-full bg-[#f3ece7] p-0.5"><span className="rounded-full bg-white px-1.5 shadow-sm">Kanban</span><span className="px-1.5 text-muted-foreground">Lista</span><span className="px-1.5 text-muted-foreground">Calendário</span></span></div><div className="grid grid-cols-3 gap-1.5 p-2">{["A fazer", "Em andamento", "Revisão"].map((column) => <div key={column} className="rounded-lg bg-[#f3ece7] p-1.5"><p className="font-semibold">{column}</p><p className="mt-1 rounded bg-white px-1.5 py-1 shadow-sm">Processo exemplo</p><p className="mt-1 rounded bg-white px-1.5 py-1 shadow-sm">Prazo de exemplo</p></div>)}</div></div><div className="flex flex-col items-center justify-start gap-3 rounded-xl border bg-[#fbf8f5] p-3 text-[10px] text-[#301b1d]" data-top-glass-handle><span className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#601b22] to-[#3e0f15] py-1 pl-2.5 pr-1.5 text-[#f4e5cd] shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_6px_14px_-8px_rgba(59,16,20,0.8)]"><BrandWordmark className="h-7" /><span className="grid h-5 w-5 place-items-center rounded-full bg-white/10"><ChevronDown className="h-3 w-3" /></span></span><p className="text-center text-muted-foreground">Barra recolhida no logo: o quadro ocupa a tela inteira.</p><div className="grid w-full grid-cols-4 gap-1">{[0, 1, 2, 3].map((index) => <span key={index} className="h-12 rounded-md bg-[#f3ece7]" />)}</div></div></PreviewGrid>;
}
function ClaudeConnectorPreview() {
  return <PreviewGrid label="Prévia da área Claude e da autorização no TaskFlow"><div className="rounded-xl border bg-background p-4 text-xs" data-claude-connection-status><p className="flex items-center gap-1.5 font-semibold"><Sparkles className="h-3.5 w-3.5 text-primary" /> Claude</p><div className="mt-3 flex items-center gap-2 rounded-lg border p-2"><CheckCircle2 className="h-4 w-4 text-primary" /> Conectado<span className="ml-auto rounded border px-2 py-1">Desconectar</span></div><div className="mt-3 rounded-lg border p-2" data-claude-request><p className="font-semibold">Pedir ao Claude · Ctrl/⌘ + J</p><p className="mt-1 text-muted-foreground">Crie um card para revisar o contrato amanhã</p><p className="mt-1 text-muted-foreground">Contexto: Cliente de exemplo</p></div></div><div className="rounded-xl border bg-background p-4 text-xs" data-claude-consent><strong>Permitir acesso ao seu TaskFlow?</strong><p className="mt-2 text-muted-foreground">Vê o que você vê. Cria e altera só com a sua aprovação. Nunca exclui.</p><div className="mt-3 flex justify-end gap-2"><span className="rounded border px-3 py-1.5">Negar</span><span className="rounded bg-primary px-3 py-1.5 text-primary-foreground">Permitir</span></div><p className="mt-3 flex gap-1.5 text-muted-foreground"><ShieldCheck className="h-3.5 w-3.5" /> Sempre no seu nome</p></div></PreviewGrid>;
}
function CrmColumnOrderPreview() {
  const columns = [
    ["Novos Leads", "#3278d4"],
    ["Atendendo", "#16a77e"],
    ["Qualificados", "#5b45ad"],
  ] as const;
  return (
    <PreviewGrid label="Prévia da reordenação das colunas do CRM">
      <div className="rounded-xl border bg-background p-3 text-[10px]" data-crm-column-drag>
        <p className="font-semibold">Arraste pelo título</p>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          {columns.map(([label, color], index) => (
            <div
              key={label}
              className={`rounded-lg border bg-muted/30 p-1.5 ${index === 0 ? "-translate-y-1 shadow-md ring-1 ring-primary/40" : ""}`}
              style={{ borderTop: `3px solid ${color}` }}
            >
              <p className="flex items-center gap-0.5 font-semibold">
                <GripVertical className="h-3 w-3 text-muted-foreground" />
                {label}
              </p>
              <p className="mt-1 rounded bg-card px-1 py-1 shadow-sm">Lead de exemplo</p>
            </div>
          ))}
        </div>
      </div>
      <div className="rounded-xl border bg-background p-3 text-[10px]" data-crm-column-position>
        <p className="font-semibold">Editar coluna</p>
        <p className="mt-2 text-muted-foreground">Posição no funil</p>
        <div className="mt-1 flex items-center gap-1.5">
          <span className="inline-flex items-center gap-0.5 rounded border px-1.5 py-1">
            <ChevronLeft className="h-3 w-3" /> Esquerda
          </span>
          <span className="tabular-nums text-muted-foreground">1 de 6</span>
          <span className="inline-flex items-center gap-0.5 rounded border px-1.5 py-1">
            Direita <ChevronRight className="h-3 w-3" />
          </span>
        </div>
        <p className="mt-2 text-muted-foreground">Vale para todos neste ambiente.</p>
      </div>
    </PreviewGrid>
  );
}
function MagalhaesProposalRetainerPreview() {
  return (
    <PreviewGrid label="Prévia da proposta de assessoria mensal para duas empresas">
      <div className="space-y-2 rounded-xl border bg-background p-3 text-[10px]" data-proposal-retainer-form>
        <p className="font-semibold text-primary">Honorários</p>
        <div className="grid grid-cols-3 gap-1">
          <span className="rounded border px-1.5 py-1 text-muted-foreground">Valor fixo</span>
          <span className="rounded border px-1.5 py-1 text-muted-foreground">Fixo + êxito</span>
          <span className="rounded border border-primary bg-primary/5 px-1.5 py-1 font-semibold">Mensalidade</span>
        </div>
        <p className="rounded border px-2 py-1">☑ Valor em salários mínimos · 2 × R$ 1.621,00</p>
        <p className="rounded bg-muted px-2 py-1">Contratante 2 · Empresa Exemplo Filial</p>
        <p className="rounded bg-muted px-2 py-1">Processo à parte · Cobrança judicial · 20%</p>
        <p className="rounded bg-muted px-2 py-1">Ampliação · Outra unidade · + R$ 1.000,00</p>
      </div>
      <div className="overflow-hidden rounded-xl border bg-white text-[10px] text-[#301b1d] shadow-sm" data-proposal-retainer-pdf>
        <div className="flex items-center justify-between bg-[#591b20] px-3 py-2 text-[#fff9ed]">
          <span className="font-serif text-xs italic text-[#ddbc70]">Magalhães</span>
          <span className="text-[8px] text-[#ddbc70]">Proposta de honorários</span>
        </div>
        <div className="h-0.5 bg-[#ddbc70]" />
        <div className="space-y-1.5 p-3">
          <div className="grid grid-cols-2 gap-1">
            <p className="rounded border-l-2 border-[#ddbc70] bg-[#fbf6f0] px-1.5 py-1">Contratante 1</p>
            <p className="rounded border-l-2 border-[#ddbc70] bg-[#fbf6f0] px-1.5 py-1">Contratante 2</p>
          </div>
          <p><strong className="text-[#591b20]">Trabalhista</strong> · contratações e rescisões</p>
          <p className="rounded bg-[#591b20] px-2 py-1 font-serif font-semibold text-[#fff9ed]">
            Honorário mensal · 2 salários mínimos por mês
          </p>
          <p className="flex justify-between border-b pb-0.5"><span>Cobrança judicial</span><strong className="text-[#96702c]">20%</strong></p>
        </div>
      </div>
    </PreviewGrid>
  );
}
function MagalhaesQuoteProposalCrmPreview() {
  return (
    <PreviewGrid label="Prévia da proposta de honorários em PDF e do lead criado no CRM">
      <div className="overflow-hidden rounded-xl border bg-white text-[10px] text-[#301b1d] shadow-sm" data-proposal-pdf>
        <div className="flex items-center justify-between bg-[#591b20] px-3 py-2 text-[#fff9ed]">
          <span className="font-serif text-xs italic text-[#ddbc70]">Magalhães</span>
          <span className="text-right text-[8px] leading-tight"><span className="block text-[#ddbc70]">Proposta de honorários</span>Nº 2026-EXEMP</span>
        </div>
        <div className="h-0.5 bg-[#ddbc70]" />
        <div className="space-y-1.5 p-3">
          <p className="font-serif text-xs font-bold text-[#591b20]">Ação de exemplo</p>
          <p className="rounded border-l-2 border-[#ddbc70] bg-[#fbf6f0] px-2 py-1">Contratante: Cliente de exemplo</p>
          <p className="font-semibold text-[#591b20]">Escopo dos serviços</p>
          <p className="text-muted-foreground">▪ Análise do caso ▪ Petição ▪ Audiências</p>
          <p className="rounded bg-[#591b20] px-2 py-1 font-semibold text-[#fff9ed]">R$ 3.000,00 · 3 parcelas</p>
        </div>
      </div>
      <div className="rounded-xl border bg-background p-3 text-[10px]" data-proposal-crm-lead>
        <p className="font-semibold">CRM · Novos Leads</p>
        <div className="mt-2 rounded-lg border border-l-[3px] border-l-[#3278d4] bg-card p-2 shadow-sm">
          <p className="font-semibold">Ação de exemplo</p>
          <p className="text-muted-foreground">Cliente de exemplo</p>
          <p className="mt-1 font-semibold">R$ 3.000,00</p>
          <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary">
            <FileText className="h-3 w-3" /> Proposta nº 2026-EXEMP
          </span>
        </div>
        <p className="mt-2 text-muted-foreground">Ao abrir o lead: resumo da proposta e Baixar PDF.</p>
      </div>
    </PreviewGrid>
  );
}
const UPDATE_PREVIEWS: Record<UpdatePreviewKind, () => ReactNode> = {
  "magalhaes-acoes-lancamentos": () => (
    <PreviewGrid label="Ações de um lançamento recebido">
      <div className="mx-auto w-full max-w-60 rounded-xl border bg-card text-xs">
        <p className="rounded-t-xl border-b bg-muted/50 px-3 py-2 font-medium">Ações</p>
        <div className="flex items-center justify-between gap-1 px-3 py-3 text-muted-foreground">
          <Eye className="size-4" />
          <span className="flex items-center gap-1"><Paperclip className="size-4" />2</span>
          <span className="flex items-center gap-1 rounded-lg bg-primary/10 p-2 font-semibold text-primary">
            <ReceiptText className="size-4" /> Recibo
          </span>
          <RotateCcw className="size-4" />
        </div>
      </div>
    </PreviewGrid>
  ),
  "magalhaes-recibos": () => (
    <PreviewGrid label="Prévia do recibo de pagamento">
      <div className="mx-auto w-full max-w-60 overflow-hidden rounded border bg-white text-[#51161D] shadow-sm">
        <div className="border-b-2 border-[#D9B672] bg-[#51161D] p-2">
          <img src={goldLogo} alt="Magalhães" className="mx-auto h-9" />
        </div>
        <div className="space-y-2 p-3 text-[11px]">
          <p className="font-serif text-lg">Recibo de pagamento</p>
          <div className="border-l-2 border-[#D9B672] bg-[#FBF6EE] px-2 py-1">
            <p className="uppercase tracking-wider">Valor pago</p>
            <strong className="text-base">R$ 850,00</strong>
          </div>
          <p>Parcela 1 de 3 · Pix</p>
          <div className="flex items-center justify-center gap-1 rounded-full bg-[#51161D] p-1 text-white">
            <FileDown className="size-3" /> Baixar PDF
          </div>
        </div>
      </div>
    </PreviewGrid>
  ),
  "magalhaes-ajustes-conta": () => (
    <PreviewGrid label="Ajuste de saldo em conta manual">
      <div className="mx-auto w-full max-w-xs space-y-2 rounded-xl border bg-background p-4 text-xs tabular-nums">
        <strong>Ações da conta</strong>
        <div className="rounded-lg border">
          <p className="px-3 py-2">Editar saldo inicial</p>
          <p className="bg-primary/10 px-3 py-2 font-medium text-primary">Registrar entrada manual</p>
        </div>
        <p className="flex flex-wrap justify-between gap-1"><span>Saldo no dia</span><span>−R$ 80,00</span></p>
        <p className="flex flex-wrap justify-between gap-1"><span>Entrada manual</span><span>R$ 200,00</span></p>
        <p className="flex flex-wrap justify-between gap-1 border-t pt-2 font-semibold text-primary">
          <span>Saldo após entrada</span><span>R$ 120,00</span>
        </p>
      </div>
    </PreviewGrid>
  ),
  "magalhaes-tarifa-maquininha": () => (
    <PreviewGrid label="Tarifa da maquininha e valor líquido da baixa">
      <div className="mx-auto w-full max-w-xs space-y-2 rounded-xl border bg-background p-4 text-xs tabular-nums">
        <strong>Cartão de débito</strong>
        <div className="flex flex-wrap justify-between gap-1 rounded-lg border p-2">
          <span>Tarifa da maquininha</span><strong>1,50%</strong>
        </div>
        <p className="flex flex-wrap justify-between gap-1"><span>Pago pelo cliente</span><span>R$ 200,00</span></p>
        <p className="flex flex-wrap justify-between gap-1 text-muted-foreground"><span>Tarifa</span><span>−R$ 3,00</span></p>
        <p className="flex flex-wrap justify-between gap-1 border-t pt-2 font-semibold text-primary">
          <span>Líquido na conta</span><span>R$ 197,00</span>
        </p>
      </div>
    </PreviewGrid>
  ),
  "magalhaes-baixa-cartoes": () => (
    <PreviewGrid label="Formas de pagamento na baixa manual">
      <div className="mx-auto w-full max-w-xs space-y-2 rounded-xl border bg-background p-4 text-xs">
        <strong>Registrar baixa manual</strong>
        <p className="text-muted-foreground">Forma de pagamento</p>
        <div className="overflow-hidden rounded-lg border">
          <div className="flex items-center justify-between gap-2 bg-primary/10 px-3 py-2 text-primary">
            Cartão de crédito <CheckCircle2 className="h-4 w-4 shrink-0" />
          </div>
          <div className="border-t px-3 py-2">Cartão de débito</div>
        </div>
      </div>
    </PreviewGrid>
  ),
  "magalhaes-extrato-id-substituido": () => (
    <PreviewGrid label="Conferência de uma saída no extrato">
      <div className="space-y-2 rounded-xl border bg-background p-4 text-xs">
        <strong>Extrato Sicoob · 1 saída</strong>
        <p className="flex justify-between gap-2 border-t pt-2"><span>Débito de convênio</span><span>R$ 80,00</span></p>
        <p>Conciliação bancária · 1 pendente</p>
      </div>
    </PreviewGrid>
  ),
  "magalhaes-extrato-automatico": () => (
    <PreviewGrid label="Consulta mensal do extrato">
      <div className="space-y-2 rounded-xl border bg-background p-4 text-xs">
        <strong>Conciliação bancária</strong>
        <p>Dezembro · Pendentes</p>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2">
          <span>Pix recebido · R$ 80,00</span>
          <span className="rounded border px-2 py-1">Atualizar extrato</span>
        </div>
      </div>
    </PreviewGrid>
  ),
  "magalhaes-reabrir-lancamento": () => (
    <PreviewGrid label="Reabertura pela lista">
      <div className="space-y-2 rounded-xl border bg-background p-4 text-xs">
        <strong>Despesa de exemplo · R$ 100,00</strong>
        <p>Quitado → Reabrir lançamento</p><p className="border-t pt-2">Informe o motivo e confirme</p>
      </div>
    </PreviewGrid>
  ),
  "magalhaes-conciliacao-composta-rdc": () => (
    <PreviewGrid label="Composição de um recebimento">
      <div className="space-y-2 rounded-xl border bg-background p-4 text-xs">
        <strong>PIX recebido · R$ 500,00</strong>
        <p>Honorários · R$ 400,00</p><p>Reembolso · R$ 100,00</p>
        <p className="border-t pt-2">Falta R$ 0,00</p>
      </div>
    </PreviewGrid>
  ),
  "magalhaes-parcelar-avulso": () => (
    <PreviewGrid label="Prévia de parcelamento de uma despesa">
      <div className="space-y-2 rounded-xl border bg-background p-4 text-xs">
        <strong>Editar lançamento · Parcelado</strong>
        <p>Saldo a parcelar · R$ 120,00</p>
        <p className="border-t pt-2">1/2 · 10/12 · R$ 60,00</p>
        <p>2/2 · 10/01 · R$ 60,00</p>
      </div>
    </PreviewGrid>
  ),
  "magalhaes-busca-lancamentos": () => (
    <PreviewGrid label="Busca de lançamentos pelo nome">
      <div className="space-y-2 rounded-xl border bg-background p-4 text-xs">
        <p className="font-semibold">Contas a receber</p>
        <p className="rounded border px-2 py-1">cafe da serra</p>
        <p className="border-t pt-2">Café da Serra · Venda 12</p>
      </div>
    </PreviewGrid>
  ),
  "magalhaes-baixas-sem-conta": () => (
    <PreviewGrid label="Revisão da conta da baixa">
      <div className="space-y-2 rounded-xl border bg-background p-4 text-xs">
        <strong>Pagamento · R$ 200,00</strong>
        <p>Baixa sem conta informada</p>
        <p className="border-t pt-2">Conta ao confirmar · Sicoob</p>
      </div>
    </PreviewGrid>
  ),
  "magalhaes-baixas-compativeis": () => (
    <PreviewGrid label="Exemplo de recebimento para conciliar">
      <div className="space-y-2 rounded-xl border bg-background p-4 text-xs">
        <strong>Entrada no extrato · 01/12 · R$ 150,00</strong>
        <p>Honorários · Baixa em 02/12 · R$ 150,00</p>
        <span className="inline-block rounded-md border px-2 py-1">Revisar vínculo</span>
      </div>
    </PreviewGrid>
  ),
  "magalhaes-valor-avulso": () => (
    <PreviewGrid label="Exemplo de receita avulsa">
      <div className="rounded-xl border bg-background p-4 text-xs">
        <strong>Nova receita · Avulso</strong>
        <p className="mt-3">Valor total em R$</p>
        <p className="mt-1 rounded border p-2">1.250,00</p>
      </div>
    </PreviewGrid>
  ),
  "magalhaes-conferencia-conta-azul": () => (
    <div aria-label="Exemplo de recebimento com tarifa" className="mx-auto max-w-sm space-y-2 rounded-xl border bg-card p-4 text-xs">
      <strong>Contas a receber · Detalhes da baixa</strong>
      <p>Valor da parcela · R$ 100,00</p>
      <p>Tarifa · R$ 2,00</p>
      <p className="border-t pt-2 font-medium">Valor recebido · R$ 98,00</p>
    </div>
  ),
  "magalhaes-client-person-type": () => (
    <div aria-label="Exemplo de cadastro de pessoa física" className="mx-auto max-w-sm space-y-3 rounded-xl border bg-card p-4 text-xs">
      <strong>Novo cliente</strong>
      <div className="flex flex-wrap gap-2"><span className="rounded-md bg-primary/10 px-2 py-1 text-primary">Pessoa física</span><span className="rounded-md border px-2 py-1">Pessoa jurídica</span></div>
      <div className="grid gap-2 sm:grid-cols-2">{["Nome completo", "CPF", "RG / CIN", "Data de nascimento"].map(label => <span key={label} className="rounded border p-2">{label}</span>)}</div>
    </div>
  ),
  "magalhaes-boleto-avulso": () => (
    <div aria-label="Prévia do formulário de boleto avulso" className="mx-auto max-w-sm space-y-2 rounded-xl border bg-card p-4 text-xs">
      <strong>Novo boleto</strong>
      <p className="rounded-md border p-2">Tipo de cobrança · Boleto avulso</p>
      <div className="grid grid-cols-2 gap-2"><span>Valor · R$ 150,00</span><span>Vencimento · 15/12</span></div>
      <p>Nome do pagador · Pessoa Exemplo</p>
    </div>
  ),
  "magalhaes-finance-scroll-fix": MagalhaesFinanceScrollFixPreview,
  "magalhaes-task-list-actions": () => (<PreviewGrid label="Ações na lista e arquivos dos clientes"><div className="rounded-xl border bg-background p-4 text-xs"><p className="mb-3 rounded border p-2">Arquivos do cliente</p><div className="grid grid-cols-3 gap-2"><strong>Processo de exemplo</strong><span className="rounded border p-2">Em andamento ▾</span><span className="rounded border p-2">Alta ▾</span></div><p className="mt-3">Anexos · Todos os remetentes</p></div></PreviewGrid>),
  "magalhaes-client-tabs": () => (<PreviewGrid label="Ficha simplificada de clientes"><div className="rounded-xl border bg-background p-4 text-xs"><p className="font-semibold">Dados do cliente</p><div className="mt-3 grid grid-cols-2 gap-2">{["Cadastro", "Datas importantes", "Referências", "Anotações", "Anexos", "Tarefas arquivadas"].map(name => <span key={name} className="rounded border p-2">{name}</span>)}</div></div></PreviewGrid>),
  "magalhaes-client-directory": () => (<PreviewGrid label="Lista de cadastros dos clientes"><div className="rounded-xl border bg-background p-4 text-xs"><p className="font-semibold">Clientes</p><p className="my-3 rounded border p-2">Buscar cliente…</p>{["Cliente de exemplo A", "Cliente de exemplo B"].map(name => <div key={name} className="flex justify-between border-t py-3"><span>{name}</span><span>Editar cadastro</span></div>)}</div></PreviewGrid>),
  "magalhaes-reconciliation-guide": () => (<PreviewGrid label="Conciliação em três passos"><div className="rounded-xl border bg-background p-4 text-xs"><p className="font-semibold">1. Movimento do banco</p><p className="my-2 rounded border p-2">Entrada de exemplo · R$ 500,00</p><p className="font-semibold">2. Está em aberto / Já foi baixado / Ainda não existe</p><p className="mt-3 rounded bg-primary/10 p-2">3. Confira os dois lados → Confirmar vínculo</p></div></PreviewGrid>),
  "magalhaes-finance-month": () => (<PreviewGrid label="Filtro financeiro por mês"><div className="rounded-xl border bg-background p-4 text-xs"><p className="font-semibold">Mês de vencimento</p><div className="my-3 rounded border p-2">Novembro de 2026 ▾</div><p>01/11/2026 → 30/11/2026</p><p className="mt-2 text-muted-foreground">Receitas e despesas do mês inteiro</p></div></PreviewGrid>),
  "magalhaes-finance-export": () => (
    <PreviewGrid label="Exportação financeira em Excel e PDF">
      <div className="rounded-xl border bg-background p-4 text-xs">
        <p className="font-semibold">Extrato · Conta de exemplo</p>
        <p className="my-3">Saldo atual · R$ 1.500,00</p>
        <div className="flex flex-wrap gap-2">
          <span className="rounded border p-2">Exportar Excel</span>
          <span className="rounded border p-2">Imprimir / salvar PDF</span>
        </div>
        <p className="mt-3 text-muted-foreground">Período e data da consulta no relatório</p>
      </div>
    </PreviewGrid>
  ),
  "magalhaes-bank-reconciliation": () => (
    <PreviewGrid label="Prévia ilustrativa da conciliação bancária lado a lado">
      <div className="space-y-2 rounded-xl border bg-card p-3 text-[10px]">
        <p className="font-semibold">Extrato do banco · Novembro</p>
        <p className="rounded-lg border border-primary bg-primary/5 p-2">Recebimento de exemplo<br/>17/11 · + R$ 500,00</p>
        <p className="text-muted-foreground">1 movimentação pendente</p>
      </div>
      <div className="space-y-2 rounded-xl border bg-card p-3 text-[10px]">
        <p className="font-semibold">Lançamentos do sistema</p>
        <p>Honorário de exemplo<br/>Em aberto: R$ 500,00</p>
        <p className="rounded-lg bg-primary/10 p-2">Mesmo valor · conferir correspondência</p>
        <p className="font-semibold text-primary">Vincular lançamento</p>
      </div>
    </PreviewGrid>
  ),
  "magalhaes-finance-recurrence": () => (
    <PreviewGrid label="Prévia ilustrativa de receitas e despesas recorrentes">
      <div className="space-y-2 rounded-xl border bg-card p-3 text-[10px]">
        <p className="font-semibold">Nova receita ou despesa</p>
        <p className="rounded-lg bg-primary/10 p-2">Recorrente · Mensal</p>
        <p>Valor por ocorrência: R$ 500,00</p><p>Terminar após 3 ocorrências</p>
      </div>
      <div className="space-y-2 rounded-xl border bg-card p-3 text-[10px]">
        <p className="font-semibold">Prévia dos vencimentos</p>
        {["10/12", "10/01", "10/02"].map(date => <p key={date} className="flex justify-between rounded border p-2"><span>{date}</span><span>R$ 500,00</span></p>)}
        <p className="font-semibold">Total: R$ 1.500,00</p>
      </div>
    </PreviewGrid>
  ),
  "magalhaes-contaazul-history": () => (
    <PreviewGrid label="Prévia ilustrativa do histórico financeiro importado">
      <div className="space-y-2 rounded-xl border bg-card p-3 text-[10px]">
        <p className="font-semibold">Financeiro · Histórico do Conta Azul</p>
        <div className="rounded-lg border-2 border-dashed border-primary/40 p-3 text-center"><span aria-hidden="true">↓</span><p>Arraste arquivos aqui</p><p className="text-muted-foreground">Selecionar · Conferir · Anexar</p></div>
        <div className="rounded-lg border p-2">
          <p>Serviço de exemplo · Parcela 2/3</p>
          <p className="mt-1 text-muted-foreground">Cliente Exemplo · Operacional</p>
          <p className="mt-2 font-semibold">Original R$ 1.000,00 · Em aberto R$ 400,00</p>
        </div>
        <div className="rounded-lg border p-2">
          <p className="font-medium">Pagamento parcial</p>
          <p>Principal R$ 600,00 · Desconto R$ 20,00</p>
          <p className="mt-1 text-primary">Recebido R$ 580,00</p>
        </div>
      </div>
      <div className="space-y-2 rounded-xl border bg-card p-3 text-[10px]">
        <p className="font-semibold">Conferir conciliação</p>
        <p className="rounded-lg border p-2">Transferência entre contas · Aplicação</p>
        <p className="text-muted-foreground">
          Marcação da origem preservada. Confirme o vínculo com o extrato atual.
        </p>
        <div className="inline-flex rounded-md bg-primary px-3 py-1.5 text-primary-foreground">
          Confirmar conciliação
        </div>
      </div>
    </PreviewGrid>
  ),
  "crm-commercial-report": () => (
    <div
      role="img"
      aria-label="Prévia ilustrativa do relatório comercial do CRM com indicadores, funil e conversão por origem"
      data-crm-report-preview
      className="space-y-2 rounded-xl border bg-card p-3 text-[10px] text-card-foreground"
    >
      <p className="font-semibold">CRM · Relatório</p>
      <div className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border bg-border">
        {[
          ["Novos leads", "12"],
          ["Conversão", "25%"],
          ["Em negociação", "R$ 40 mil"],
        ].map(([label, value]) => (
          <div key={label} className="bg-card p-1.5">
            <p className="text-muted-foreground">{label}</p>
            <p className="font-semibold tabular-nums">{value}</p>
          </div>
        ))}
      </div>
      <div className="space-y-1 rounded-lg border p-2">
        {[
          ["Novos Leads", 90, "#3278d4"],
          ["Proposta", 60, "#d97706"],
          ["Negociação", 40, "#db2777"],
          ["Finalizado", 25, "#059669"],
        ].map(([label, width, color]) => (
          <div key={label as string}>
            <p>{label}</p>
            <div className="h-1.5 rounded-full bg-muted">
              <div className="h-full rounded-full" style={{ width: `${width}%`, background: color as string }} />
            </div>
          </div>
        ))}
      </div>
      <p className="rounded-lg border px-2 py-1">
        Indicação · <strong>33% de conversão</strong>
      </p>
    </div>
  ),
  "magalhaes-finance-dashboard": () => (
    <div
      role="img"
      aria-label="Prévia ilustrativa do painel financeiro com indicadores, gráfico e plano de contas"
      data-finance-dashboard-preview
      className="space-y-2 rounded-xl border bg-card p-3 text-[10px] text-card-foreground"
    >
      <div className="flex items-end justify-between gap-2">
        <div>
          <p className="text-muted-foreground">Saldo consolidado</p>
          <p className="text-base font-semibold tabular-nums">R$ 25.400,00</p>
        </div>
        <span className="rounded bg-[#003641] px-1.5 py-0.5 font-semibold text-white">Sicoob · 92% conciliado</span>
      </div>
      <div className="grid grid-cols-3 gap-px overflow-hidden rounded-lg border bg-border">
        {[
          ["bg-emerald-600", "Recebido", "R$ 9.000"],
          ["bg-destructive", "Pago", "R$ 3.100"],
          ["bg-amber-500", "Vencidos", "R$ 800"],
        ].map(([dot, label, value]) => (
          <div key={label} className="bg-card p-1.5">
            <p className="flex items-center gap-1 text-muted-foreground"><span className={`h-1.5 w-1.5 rounded-full ${dot}`} />{label}</p>
            <p className="font-semibold tabular-nums">{value}</p>
          </div>
        ))}
      </div>
      <div className="flex h-12 items-end gap-2 rounded-lg border px-2 pb-1 pt-2">
        {[45, 60, 52, 70, 64, 88].map((height, index) => (
          <div key={index} className="flex flex-1 items-end justify-center gap-px">
            <span className="w-1.5 rounded-t bg-emerald-600" style={{ height: `${height}%` }} />
            <span className="w-1.5 rounded-t bg-destructive" style={{ height: `${height / 2.4}%` }} />
          </div>
        ))}
      </div>
      <div className="rounded-lg border">
        {[["1.1", "Honorários", "R$ 8.000"], ["2.2.01", "Aluguel e condomínio", "R$ 2.000"], ["2.6.01", "Tarifas bancárias", "R$ 40"]].map(([code, name, value]) => (
          <p key={code} className="flex justify-between gap-2 border-b px-2 py-1 last:border-0">
            <span><span className="text-muted-foreground">{code}</span> {name}</span>
            <span className="tabular-nums">{value}</span>
          </p>
        ))}
      </div>
    </div>
  ),
  "magalhaes-sicoob-boletos": () => (
    <div
      role="img"
      aria-label="Prévia ilustrativa de boletos e meses consultados no Sicoob"
      className="space-y-3 rounded-xl border bg-card p-4 text-xs text-card-foreground"
    >
      <strong>Financeiro · Boletos Sicoob</strong>
      <div className="rounded-lg border p-3">
        <p>Cliente Exemplo · Honorários</p>
        <p className="mt-1 font-semibold">R$ 150,00 · Vencimento 30/11</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <span className="rounded bg-emerald-50 px-2 py-1 text-emerald-800">Registrado</span>
          <span className="rounded border px-2 py-1">Consultar situação</span>
          <span className="rounded border px-2 py-1">Baixar PDF</span>
        </div>
      </div>
      <div className="rounded-lg bg-muted p-3">
        <strong>Extrato · Meses consultados</strong>
        <p className="mt-2">Janeiro · Sem movimentos retornados</p>
        <p>Fevereiro · 3 movimentações</p>
      </div>
    </div>
  ),
  "magalhaes-sicoob": () => (
    <div role="img" aria-label="Prévia ilustrativa do saldo, extrato e conciliação Sicoob" className="space-y-3 rounded-xl border bg-card p-4 text-xs text-card-foreground">
      <div className="flex items-center justify-between gap-2"><strong>Financeiro · Sicoob</strong><RefreshCw className="h-4 w-4 text-primary" /></div>
      <div className="grid grid-cols-2 gap-2"><div className="rounded-lg bg-muted p-2"><p>Saldo do banco</p><strong>R$ 1.200,00</strong></div><div className="rounded-lg bg-muted p-2"><p>Novembro · Exemplo</p><span>1 não conciliada</span></div></div>
      <div className="flex items-center justify-between gap-2 border-t pt-2"><span>Recebimento de honorários</span><span className="rounded border px-2 py-1 text-primary">Conciliar</span></div>
      <div className="flex items-center justify-between gap-2"><span>Despesa do escritório</span><span className="flex items-center gap-1 text-emerald-700"><CheckCircle2 className="h-3 w-3" />Conciliada</span></div>
    </div>
  ),
  "magalhaes-proposal-retainer": MagalhaesProposalRetainerPreview,
  "crm-column-order": CrmColumnOrderPreview,
  "magalhaes-quote-proposal-crm": MagalhaesQuoteProposalCrmPreview,
  "magalhaes-finance-orders": () => (
    <PreviewGrid label="Prévia de serviços e compras com geração de parcelas">
      <div className="space-y-3 rounded-xl border bg-background p-4 text-xs">
        <strong>Ordem de serviço · Exemplo</strong>
        <p className="rounded bg-muted p-2">Parecer jurídico · 2 × R$ 150,00</p>
        <p>Desconto R$ 30,00 · Total R$ 270,00</p>
        <p className="text-primary">Rascunho → Em andamento → Concluído</p>
      </div>
      <div className="space-y-3 rounded-xl border bg-background p-4 text-xs">
        <strong>Gerar financeiro</strong>
        <p className="rounded bg-muted p-2">Serviços → Contas a receber</p>
        <p className="rounded bg-muted p-2">Compras → Contas a pagar</p>
        <p>3 parcelas de R$ 90,00 · Histórico preservado</p>
      </div>
    </PreviewGrid>
  ),
  "magalhaes-office-finance": () => (
    <div role="img" aria-label="Financeiro com contratos recorrentes, orçamentos e contas a receber" className="space-y-2 rounded-lg border bg-card p-3 text-xs text-card-foreground">
      <strong>Financeiro</strong>
      <div className="flex gap-2 text-[10px] text-primary"><span>Orçamentos</span><span>Contratos</span><span>Contas</span></div>
      <div className="flex flex-wrap gap-2">
        <span className="rounded bg-muted px-2 py-1">Contas a receber</span>
        <span className="rounded bg-muted px-2 py-1">Contas a pagar</span>
      </div>
      <div className="flex items-center justify-between gap-2 border-t pt-2">
        <span>Honorários · Parcela 1/3</span>
        <span className="text-primary">Registrar baixa</span>
      </div>
    </div>
  ),
  "claude-connect-documents": ClaudeConnectDocumentsPreview,
  "claude-reads-scanned-files": ClaudeReadsScannedFilesPreview,
  "magalhaes-finance-shortcuts": MagalhaesFinanceShortcutsPreview,
  "magalhaes-proposal-trash": MagalhaesProposalTrashPreview,
  "crm-free-columns": CrmFreeColumnsPreview,
  "magalhaes-finance-plan-filter": MagalhaesFinancePlanFilterPreview,
  "magalhaes-top-glass-nav": MagalhaesTopGlassNavPreview,
  "claude-connector": ClaudeConnectorPreview,
  "magalhaes-process-navigation": MagalhaesProcessNavigationPreview,
  "magalhaes-clean-documents": MagalhaesCleanDocumentsPreview,
  "magalhaes-client-files-fast": MagalhaesClientFilesFastPreview,
  "magalhaes-all-tasks": MagalhaesAllTasksPreview,
  "magalhaes-active-nav": MagalhaesActiveNavPreview,
  "magalhaes-client-single": MagalhaesClientSinglePreview,
  "magalhaes-task-neon": MagalhaesTaskNeonPreview,
  "magalhaes-direct-users": MagalhaesDirectUsersPreview,
  "magalhaes-password": MagalhaesPasswordPreview,
  "magalhaes-neon": MagalhaesNeonPreview,
  "magalhaes-local": MagalhaesLocalPreview,
  "magalhaes-brand": MagalhaesBrandPreview,
  "subtask-attachment-indicator": SubtaskAttachmentIndicatorPreview,
  "subtask-file-thumbnails": SubtaskFileThumbnailsPreview,
  "subtask-dragged-images": SubtaskDraggedImagesPreview,
  "automatic-safe-update": AutomaticSafeUpdatePreview,
  "subtask-pasted-prints": SubtaskPastedPrintsPreview,
  "client-calendar-references": ClientCalendarReferencesPreview,
  "agenda-google-compact-actions": AgendaGoogleCompactActionsPreview,
  "agenda-google-connection-layout": AgendaGoogleConnectionLayoutPreview,
  "reports-period-layout": ReportsPeriodLayoutPreview,
  "mobile-client-cards": MobileClientCardsPreview,
  "dashboard-mobile-metrics": DashboardMobileMetricsPreview,
  "mobile-obligations-metrics": MobileObligationsMetricsPreview,
  "mobile-task-toolbar": MobileTaskToolbarPreview,
  "dashboard-filter-panel": DashboardFilterPanelPreview,
  "team-distribution-labels": TeamDistributionLabelsPreview,
  "compact-environments-mobile": CompactEnvironmentsMobilePreview,
  "animated-sidebar": AnimatedSidebarPreview,
  "recent-update-history": RecentUpdateHistoryPreview,
  "sidebar-control-footer": SidebarControlFooterPreview,
  "mobile-layout": MobileLayoutPreview,
  "meeting-delete-history": MeetingDeleteHistoryPreview,
  "collaborator-sync": CollaboratorSyncPreview,
  "client-important-dates": ClientImportantDatesPreview,
  "member-team-dashboard": MemberTeamDashboardPreview,
  "report-subtask-metrics": ReportSubtaskMetricsPreview,
  "meeting-empty-close": MeetingEmptyClosePreview,
  "meeting-auto-complete": MeetingAutoCompletePreview,
  "permission-save": PermissionSavePreview,
  "permission-nav-order": PermissionNavOrderPreview,
  "crm-avatar-aligned": CrmAvatarAlignedPreview,
  "crm-without-contact": CrmWithoutContactPreview,
  "crm-company-labels": CrmCompanyLabelsPreview,
  "crm-company": CrmCompanyPreview,
  "crm-columns": CrmColumnsPreview,
  "crm-pipeline": CrmPipelinePreview,
  "subtask-participation": SubtaskParticipationPreview,
  "calendar-subtask-dates": CalendarSubtaskDatesPreview,
  "update-one-click": UpdateOneClickPreview,
  "update-retry": UpdateRetryPreview,
  "assignment-popup-read": AssignmentPopupReadPreview,
  "update-shortcut": UpdateShortcutPreview,
  "calendar-subtasks": CalendarSubtasksPreview,
  "update-flow": UpdateFlowPreview,
  "task-card-activity": TaskCardActivityPreview,
  "task-edit": TaskEditPreview,
  "calendar-reschedule": CalendarReschedulePreview,
  "links-calendar": TaskLinksCalendarPreview,
  "task-prints": TaskDescriptionPreview,
  dashboard: DashboardUpdatePreview,
};

export function AppUpdatePreview({ kind }: { kind: UpdatePreviewKind }) {
  const Preview = UPDATE_PREVIEWS[kind];
  return <Preview />;
}
