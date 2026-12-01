import { describe, expect, it } from "vitest";
import type { Client } from "@/hooks/use-data";
import { registrationFromClient, registrationPayload } from "./client-registration";
import { proposalParty } from "./finance-proposal";

describe("cadastro de clientes da advocacia", () => {
  it("round-trips personal identification and the formatted address", () => {
    const draft = {
      ...registrationFromClient(),
      name: "Pessoa Exemplo",
      cpf: "529.982.247-25",
      birth_date: "1998-07-01",
      identity_number: "ABC",
      mother_name: "Exemplo",
      street: "Rua Exemplo",
      street_number: "10",
      state: "mt",
      postal_code: "78000-000",
    };
    const saved = registrationPayload(draft);
    expect(saved).toMatchObject({
      person_type: "individual",
      cpf: "52998224725",
      cnpj: null,
      address: "Rua Exemplo, 10, MT, 78000-000",
    });
    expect(registrationPayload(registrationFromClient(saved as Client))).toEqual(saved);
    expect(proposalParty(saved).document).toBe("52998224725");
  });
  it("keeps the company display name and document separate from individual-only inputs", () => {
    const saved = registrationPayload({
      ...registrationFromClient(),
      person_type: "company",
      legal_name: "Exemplo Ltda.",
      trade_name: "Exemplo",
      cnpj: "11.222.333/0001-81",
      cpf: "invalid",
      profession: "Unsubmitted",
    });
    expect(saved).toMatchObject({ name: "Exemplo", person_type: "company", cpf: null });
    expect(saved).not.toHaveProperty("profession");
    expect(proposalParty(saved).document).toBe("11.222.333/0001-81");
  });
  it("keeps an unclassified legacy record and address editable without guessing from a name", () => {
    const legacy = {
      name: "Cadastro antigo",
      trade_name: "Cadastro antigo",
      address: "Endereço antigo",
    } as Client;
    const saved = registrationPayload(registrationFromClient(legacy));
    expect(saved).toMatchObject({ name: legacy.name, person_type: null, address: legacy.address });
    expect(saved).not.toHaveProperty("trade_name");
    const converted = registrationPayload(
      registrationFromClient({ ...legacy, cnpj: "529.982.247-25" }),
    );
    expect(converted).toMatchObject({ person_type: "individual", cpf: "52998224725", cnpj: null });
  });
  it("accepts a name alone and rejects an invalid supplied CPF", () => {
    const draft = { ...registrationFromClient(), name: "Pessoa Exemplo" };
    expect(registrationPayload(draft).cpf).toBeNull();
    expect(() => registrationPayload({ ...draft, cpf: "123" })).toThrow("CPF");
  });
});
