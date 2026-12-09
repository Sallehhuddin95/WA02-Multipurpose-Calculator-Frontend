import { z } from "zod";

import { getActiveLindung24Phase } from "@/features/salary-calculator/services/calculate-salary";
import {
  LINDUNG24_PHASES,
  WORKER_CATEGORIES,
} from "@/features/salary-calculator/types/salary-calculator";
import type { Translator } from "@/lib/i18n/messages";

export function createSalaryCalculatorFormSchema(t: Translator) {
  return z
    .object({
      grossMonthlySalary: z.coerce
        .number()
        .gt(0, t("salary.error.grossMonthlySalary")),
      workerCategory: z.enum(WORKER_CATEGORIES, {
        errorMap: () => ({ message: t("salary.error.workerCategory") }),
      }),
      foreignWorkerEpfOptIn: z.boolean(),
      foreignWorkerPcbRate: z.coerce.number().optional(),
      lindung24OptIn: z.boolean(),
      lindung24Phase: z
        .enum(LINDUNG24_PHASES, {
          errorMap: () => ({ message: t("salary.error.lindung24Phase") }),
        })
        .default(() => getActiveLindung24Phase()),
      allowancesEnabled: z.boolean().default(false),
      travelAllowance: z.coerce.number().default(0),
      childcareAllowance: z.coerce.number().default(0),
      parkingAllowance: z.coerce.number().default(0),
      mealAllowance: z.coerce.number().default(0),
      phoneBillAllowance: z.coerce.number().default(0),
      taxableAllowance: z.coerce.number().default(0),
      employeeEpfRate: z.coerce
        .number()
        .min(0, t("salary.error.epfRate.negative"))
        .max(100, t("salary.error.epfRate.max"))
        .optional(),
      employerEpfRate: z.coerce
        .number()
        .min(0, t("salary.error.epfRate.negative"))
        .max(100, t("salary.error.epfRate.max"))
        .optional(),
    })
    .superRefine((values, context) => {
      if (
        values.workerCategory === "foreign-worker" &&
        values.foreignWorkerPcbRate !== undefined
      ) {
        if (values.foreignWorkerPcbRate < 0) {
          context.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("salary.error.foreignWorkerPcbRate.negative"),
            path: ["foreignWorkerPcbRate"],
          });
        } else if (values.foreignWorkerPcbRate > 100) {
          context.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("salary.error.foreignWorkerPcbRate.max"),
            path: ["foreignWorkerPcbRate"],
          });
        }
      }

      if (values.allowancesEnabled) {
        const allowanceFields = [
          "travelAllowance",
          "childcareAllowance",
          "parkingAllowance",
          "mealAllowance",
          "phoneBillAllowance",
          "taxableAllowance",
        ] as const;

        for (const field of allowanceFields) {
          if (values[field] < 0) {
            context.addIssue({
              code: z.ZodIssueCode.custom,
              message: t("salary.error.allowance.negative"),
              path: [field],
            });
          }
        }
      }
    });
}

export type SalaryCalculatorFormSchema = z.infer<
  ReturnType<typeof createSalaryCalculatorFormSchema>
>;
