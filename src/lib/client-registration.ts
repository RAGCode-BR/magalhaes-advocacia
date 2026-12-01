import type { Client } from "@/hooks/use-data";
import { validDocument } from "./sicoob-boleto";

export type ClientPersonType = "individual" | "company";
export const personalFields = [
  ["social_name", "Nome social"],
  ["cpf", "CPF"],
  ["identity_number", "RG / CIN"],
  ["identity_issuer", "Órgão expedidor e UF"],
  ["identity_issued_on", "Data de emissão"],
  ["birth_date", "Data de nascimento"],
  ["nationality", "Nacionalidade"],
  ["birthplace", "Naturalidade (cidade e UF)"],
  ["marital_status", "Estado civil"],
  ["profession", "Profissão"],
  ["mother_name", "Nome da mãe"],
  ["father_name", "Nome do pai"],
  ["spouse_name", "Nome do cônjuge ou companheiro(a)"],
] as const;
export const companyFields = [
  ["legal_name", "Razão social"],
  ["trade_name", "Nome fantasia"],
  ["cnpj", "CNPJ"],
  ["state_registration", "Inscrição estadual"],
  ["municipal_registration", "Inscrição municipal"],
] as const;
export const addressFields = [
  ["postal_code", "CEP"],
  ["street", "Logradouro"],
  ["street_number", "Número"],
  ["complement", "Complemento"],
  ["district", "Bairro"],
  ["city", "Cidade"],
  ["state", "UF"],
] as const;
const contactFields = [
  ["phone", "Telefone / celular"],
  ["email", "E-mail"],
  ["responsible", "Responsável"],
] as const;
const fields = [...personalFields, ...companyFields, ...addressFields, ...contactFields] as const;
type Field = (typeof fields)[number][0];
export type ExtraClientFields = Partial<
  Record<(typeof personalFields | typeof addressFields)[number][0], string | null>
> & {
  person_type?: ClientPersonType | null;
};
export type ClientRegistration = Record<Field | "name", string> & {
  person_type: ClientPersonType | "";
};

export function documentType(document?: string | null): ClientPersonType | null {
  const value = document?.replace(/[.\s/-]/g, "") ?? "";
  if (/^\d{11}$/.test(value)) return "individual";
  if (/^[A-Z0-9]{12}\d{2}$/i.test(value)) return "company";
  return null;
}
export function registrationFromClient(client?: Client): ClientRegistration {
  const draft = Object.fromEntries(fields.map(([key]) => [key, client?.[key] ?? ""])) as Record<
    Field,
    string
  >;
  const type = client
    ? client.person_type || documentType(client.cpf || client.cnpj) || ""
    : "individual";
  if (type === "individual" && !draft.cpf && documentType(draft.cnpj) === "individual") {
    draft.cpf = draft.cnpj;
    draft.cnpj = "";
  }
  if (type === "company" && !draft.legal_name && !draft.trade_name)
    draft.legal_name = client?.name ?? "";
  if (!addressFields.some(([key]) => draft[key])) draft.street = client?.address ?? "";
  return { ...draft, name: client?.name ?? "", person_type: type };
}

export function registrationPayload(draft: ClientRegistration) {
  const individual = draft.person_type === "individual";
  const company = draft.person_type === "company";
  const name = company ? draft.trade_name.trim() || draft.legal_name.trim() : draft.name.trim();
  if (!name)
    throw new Error(
      company ? "Informe a razão social ou o nome fantasia." : "Informe o nome do cliente.",
    );
  const values = Object.fromEntries(
    fields.map(([key]) => [key, draft[key].trim() || null]),
  ) as Record<Field, string | null>;
  if (individual && values.cpf) {
    const cpf = values.cpf.replace(/[.\s-]/g, "");
    if (!/^\d{11}$/.test(cpf) || !validDocument(cpf)) throw new Error("Confira o CPF informado.");
    values.cpf = cpf;
  }
  if (company && values.cnpj && documentType(values.cnpj) !== "company")
    throw new Error("Confira o CNPJ informado.");
  if (values.postal_code && !/^\d{5}-?\d{3}$/.test(values.postal_code))
    throw new Error("Informe o CEP com oito dígitos.");
  if (
    values.state &&
    !/^(AC|AL|AP|AM|BA|CE|DF|ES|GO|MA|MT|MS|MG|PA|PB|PR|PE|PI|RJ|RN|RS|RO|RR|SC|SP|SE|TO)$/i.test(
      values.state,
    )
  )
    throw new Error("Confira a UF do endereço.");
  if (values.state) values.state = values.state.toUpperCase();
  const address =
    [
      values.street,
      values.street_number,
      values.complement,
      values.district,
      values.city,
      values.state,
      values.postal_code,
    ]
      .filter(Boolean)
      .join(", ") || null;
  const selected = [
    ...contactFields,
    ...addressFields,
    ...(individual ? personalFields : company ? companyFields : []),
  ];
  const payload: Partial<Record<Field, string | null>> = {};
  for (const [key] of selected) payload[key] = values[key];
  return {
    ...payload,
    name,
    person_type: draft.person_type || null,
    address,
    ...(individual ? { cnpj: null } : company ? { cpf: null } : {}),
  };
}
