import { useEffect } from "react";
import { useMutation } from "@apollo/client/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  CATEGORY_COLORS,
  ColorRadioGroup,
} from "@/components/ui/color-radio-group";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { FormInput } from "@/components/ui/form-input";
import { CATEGORY_ICON_OPTIONS } from "@/lib/category-icons";
import { getGraphQLErrorMessage } from "@/lib/graphql/errors";
import {
  CREATE_CATEGORY_MUTATION,
  UPDATE_CATEGORY_MUTATION,
} from "@/lib/graphql/mutations/categories";
import { CATEGORIES_QUERY } from "@/lib/graphql/queries/categories";
import { cn } from "@/lib/utils";
import type { Category } from "@/types";

const categorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Informe o título da categoria.")
    .max(50, "O título deve ter no máximo 50 caracteres."),
  description: z
    .string()
    .trim()
    .max(150, "A descrição deve ter no máximo 150 caracteres.")
    .optional(),
  icon: z.string().min(1, "Selecione um ícone."),
  color: z.string().min(1, "Selecione uma cor."),
});

type CategoryFormValues = z.infer<typeof categorySchema>;

interface CreateCategoryResponse {
  createCategory: Category;
}

interface UpdateCategoryResponse {
  updateCategory: Category;
}

export interface CategoryFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category?: Category | null;
}

const DEFAULT_ICON = CATEGORY_ICON_OPTIONS[0].value;
const DEFAULT_COLOR = CATEGORY_COLORS[0].value;

export function CategoryFormDialog({
  open,
  onOpenChange,
  category = null,
}: CategoryFormDialogProps) {
  const isEditing = Boolean(category);

  const [createCategory] = useMutation<CreateCategoryResponse>(
    CREATE_CATEGORY_MUTATION,
    {
      refetchQueries: [{ query: CATEGORIES_QUERY }],
      awaitRefetchQueries: true,
    },
  );

  const [updateCategory] = useMutation<UpdateCategoryResponse>(
    UPDATE_CATEGORY_MUTATION,
    {
      refetchQueries: [{ query: CATEGORIES_QUERY }],
      awaitRefetchQueries: true,
    },
  );

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: "",
      description: "",
      icon: DEFAULT_ICON,
      color: DEFAULT_COLOR,
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        name: category?.name ?? "",
        description: category?.description ?? "",
        icon: category?.icon ?? DEFAULT_ICON,
        color: category?.color ?? DEFAULT_COLOR,
      });
    }
  }, [open, category, reset]);

  const onSubmit = async (values: CategoryFormValues) => {
    const payload = {
      name: values.name,
      description: values.description || null,
      icon: values.icon,
      color: values.color,
    };

    try {
      if (isEditing && category) {
        await updateCategory({
          variables: {
            id: category.id,
            data: payload,
          },
        });
        toast.success("Categoria atualizada com sucesso!");
      } else {
        await createCategory({
          variables: {
            data: payload,
          },
        });
        toast.success("Categoria criada com sucesso!");
      }

      onOpenChange(false);
    } catch (error) {
      const message = getGraphQLErrorMessage(
        error,
        isEditing
          ? "Não foi possível atualizar a categoria. Tente novamente."
          : "Não foi possível criar a categoria. Tente novamente.",
      );
      if (message.toLowerCase().includes("já existe")) {
        setError("name", { type: "server", message });
      }
      toast.error(message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader className="space-y-1 pr-10 text-left">
          <DialogTitle className="text-base font-semibold leading-6 text-gray-800">
            {isEditing ? "Editar categoria" : "Nova categoria"}
          </DialogTitle>
          <DialogDescription className="text-sm leading-5 text-gray-600">
            {isEditing
              ? "Atualize as informações da categoria"
              : "Organize suas transações com categorias"}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <FormInput
            label="Título"
            placeholder="Ex. Alimentação"
            error={errors.name?.message}
            disabled={isSubmitting}
            {...register("name")}
          />

          <FormInput
            label="Descrição"
            placeholder="Descrição da categoria"
            helperText="Opcional"
            error={errors.description?.message}
            disabled={isSubmitting}
            {...register("description")}
          />

          <Controller
            name="icon"
            control={control}
            render={({ field }) => (
              <div className="flex flex-col">
                <span
                  className={cn(
                    "mb-2 text-sm font-medium leading-5",
                    errors.icon ? "text-danger" : "text-gray-700",
                  )}
                >
                  Ícone
                </span>
                <div
                  role="radiogroup"
                  aria-label="Ícone da categoria"
                  className="grid grid-cols-8 gap-2"
                >
                  {CATEGORY_ICON_OPTIONS.map((option) => {
                    const Icon = option.icon;
                    const isSelected = field.value === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        aria-label={option.label}
                        title={option.label}
                        disabled={isSubmitting}
                        onClick={() => field.onChange(option.value)}
                        className={cn(
                          "flex h-10 w-full items-center justify-center rounded-lg border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-base/30 disabled:pointer-events-none disabled:opacity-50",
                          isSelected
                            ? "border-brand-base bg-gray-100 text-gray-800 ring-1 ring-brand-base"
                            : "border-gray-300 bg-white text-gray-600 hover:bg-gray-100 hover:text-gray-800",
                        )}
                      >
                        <Icon className="h-4 w-4" />
                      </button>
                    );
                  })}
                </div>
                {errors.icon?.message && (
                  <p className="mt-2 text-xs leading-4 text-danger">
                    {errors.icon.message}
                  </p>
                )}
              </div>
            )}
          />

          <Controller
            name="color"
            control={control}
            render={({ field }) => (
              <ColorRadioGroup
                label="Cor"
                value={field.value}
                onValueChange={field.onChange}
                error={errors.color?.message}
                disabled={isSubmitting}
              />
            )}
          />

          <Button
            type="submit"
            variant="solid"
            className="mt-2 w-full"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Salvando...
              </>
            ) : (
              "Salvar"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
