import { faker } from "@faker-js/faker";
import crypto from "node:crypto";

export interface SyntheticCustomer {
  readonly firstName: string;
  readonly lastName: string;
  readonly street: string;
  readonly city: string;
  readonly state: string;
  readonly zipCode: string;
  readonly phoneNumber: string;
  readonly ssn: string;
  readonly username: string;
  readonly password: string;
}

function uniqueToken(workerIndex = 0): string {
  const rand = crypto.randomBytes(3).toString("hex");
  return `w${workerIndex}${Date.now().toString(36).slice(-4)}${rand}`;
}

export class CustomerDataFactory {
  static build(
    overrides: Partial<SyntheticCustomer> = {},
    workerIndex = 0,
    seed?: number,
  ): SyntheticCustomer {
    if (seed !== undefined) {
      faker.seed(seed);
    }
    const token = uniqueToken(workerIndex);
    return {
      firstName: faker.person.firstName().replace(/[^a-zA-Z]/g, "") || "Alex",
      lastName: faker.person.lastName().replace(/[^a-zA-Z]/g, "") || "Morgan",
      street: faker.location.streetAddress(),
      city: faker.location.city(),
      state: faker.location.state({ abbreviated: true }),
      zipCode: faker.location.zipCode("#####"),
      phoneNumber: `555-${faker.string.numeric(3)}-${faker.string.numeric(4)}`,
      // Obviously fictional synthetic identification for ParaBank demo only
      ssn: `000-00-${faker.string.numeric(4)}`,
      username: `mg_${token}`,
      password: `Sb!${token}9`,
      ...overrides,
    };
  }
}

export interface PayeePayload {
  readonly name: string;
  readonly address: {
    readonly street: string;
    readonly city: string;
    readonly state: string;
    readonly zipCode: string;
  };
  readonly phoneNumber: string;
  readonly accountNumber: number;
}

export class BillPayDataFactory {
  static buildPayee(overrides: Partial<PayeePayload> = {}): PayeePayload {
    return {
      name: `${faker.company.name()} Utility`,
      address: {
        street: faker.location.streetAddress(),
        city: faker.location.city(),
        state: faker.location.state({ abbreviated: true }),
        zipCode: faker.location.zipCode("#####"),
      },
      phoneNumber: `555-${faker.string.numeric(3)}-${faker.string.numeric(4)}`,
      accountNumber: faker.number.int({ min: 10000, max: 99999 }),
      ...overrides,
    };
  }
}
