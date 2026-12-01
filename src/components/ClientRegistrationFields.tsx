import { Input } from "@/components/ui/input";
import {
  addressFields,
  companyFields,
  personalFields,
  type ClientRegistration,
} from "@/lib/client-registration";

export function ClientRegistrationFields({
  draft,
  onChange,
}: {
  draft: ClientRegistration;
  onChange: (draft: ClientRegistration) => void;
}) {
  function field(key: keyof ClientRegistration, label: string) {
    const type =
      key === "birth_date" || key === "identity_issued_on"
        ? "date"
        : key === "email"
          ? "email"
          : key === "phone"
            ? "tel"
            : "text";
    return (
      <label key={key} className="grid min-w-0 gap-1.5 text-sm font-medium">
        {label}
        <Input
          type={type}
          value={draft[key]}
          maxLength={key === "state" ? 2 : undefined}
          onChange={(e) => onChange({ ...draft, [key]: e.target.value })}
        />
      </label>
    );
  }
  return (
    <div className="space-y-6">
      <section className="space-y-4">
        <h2 className="font-semibold">Identificação</h2>
        <label className="grid gap-1.5 text-sm font-medium sm:max-w-xs">
          Tipo de pessoa
          <select
            className="h-10 rounded-md border border-input bg-background px-3"
            value={draft.person_type}
            onChange={(e) => {
              const type = e.target.value as ClientRegistration["person_type"];
              onChange({
                ...draft,
                person_type: type,
                legal_name:
                  type === "company" && !draft.legal_name && !draft.trade_name
                    ? draft.name
                    : draft.legal_name,
              });
            }}
          >
            {!draft.person_type && <option value="">Selecione o tipo de pessoa</option>}
            <option value="individual">Pessoa física</option>
            <option value="company">Pessoa jurídica</option>
          </select>
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          {draft.person_type !== "company" &&
            field("name", draft.person_type === "individual" ? "Nome completo" : "Nome do cliente")}
          {draft.person_type === "individual" &&
            personalFields.map(([key, label]) => field(key, label))}
          {draft.person_type === "company" &&
            companyFields.map(([key, label]) => field(key, label))}
        </div>
      </section>
      <section className="space-y-3 border-t pt-5">
        <h2 className="font-semibold">Contato</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {field("phone", "Telefone / celular")}
          {field("email", "E-mail")}
          {field(
            "responsible",
            draft.person_type === "individual" ? "Representante legal (se houver)" : "Responsável",
          )}
        </div>
      </section>
      <section className="space-y-3 border-t pt-5">
        <h2 className="font-semibold">Endereço</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {addressFields.map(([key, label]) => field(key, label))}
        </div>
      </section>
    </div>
  );
}
