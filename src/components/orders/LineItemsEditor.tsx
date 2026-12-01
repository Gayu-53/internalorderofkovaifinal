"use client";

import { Plus, Trash2, UploadCloud, X } from "lucide-react";
import { TextField } from "@/components/ui/Field";
import { CustomizationFields } from "@/components/orders/CustomizationFields";
import type { CustomField } from "@/lib/types";

export interface EditableLineItem {
  category_text: string;
  product_text: string;
  quantity: string;
  size: string;
  colour: string;
  customization_data: CustomField[];
  image_file?: File | null;
  image_preview?: string | null;
  image_url?: string | null;
  image_path?: string | null;
}

export function emptyLineItem(): EditableLineItem {
  return {
    category_text: "",
    product_text: "",
    quantity: "1",
    size: "",
    colour: "",
    customization_data: [],
    image_file: null,
    image_preview: null,
    image_url: null,
    image_path: null,
  };
}

/**
 * Lets one order hold several products for the same customer.
 * Each product has its own card with its dedicated picture upload,
 * category, product name, quantity, size, colour, and customization.
 */
export function LineItemsEditor({
  items,
  onChange,
  errors,
}: {
  items: EditableLineItem[];
  onChange: (items: EditableLineItem[]) => void;
  errors?: Record<number, { categoryText?: string; productText?: string }>;
}) {
  function updateItem(index: number, patch: Partial<EditableLineItem>) {
    onChange(items.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function addItem() {
    onChange([...items, emptyLineItem()]);
  }

  function removeItem(index: number) {
    onChange(items.filter((_, i) => i !== index));
  }

  function handleFileSelect(index: number, file: File) {
    const existingPreview = items[index]?.image_preview;
    if (existingPreview) {
      URL.revokeObjectURL(existingPreview);
    }
    const preview = URL.createObjectURL(file);
    updateItem(index, {
      image_file: file,
      image_preview: preview,
    });
  }

  function removeImage(index: number) {
    const existingPreview = items[index]?.image_preview;
    if (existingPreview) {
      URL.revokeObjectURL(existingPreview);
    }
    updateItem(index, {
      image_file: null,
      image_preview: null,
      image_url: null,
      image_path: null,
    });
  }

  return (
    <div className="space-y-5">
      {items.map((item, index) => {
        const hasImage = Boolean(item.image_preview || item.image_url);
        const imageSrc = item.image_preview || item.image_url;

        return (
          <div
            key={index}
            className="rounded-2xl border border-border bg-paper/30 p-4 transition-all md:p-5"
          >
            {/* Header: Product # and delete button */}
            <div className="mb-4 flex items-center justify-between border-b border-border/60 pb-3">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-brand-dark text-xs font-bold text-white">
                  {index + 1}
                </span>
                <p className="text-sm font-bold text-ink">
                  Product {index + 1}
                </p>
              </div>

              {items.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  aria-label={`Remove product ${index + 1}`}
                  className="flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-ink-muted transition-colors hover:bg-status-pending/10 hover:text-status-pending-text"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </button>
              )}
            </div>

            <div className="space-y-4">
              {/* Product Picture Upload Section */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Product Picture
                </label>

                {hasImage && imageSrc ? (
                  <div className="relative flex items-center gap-3.5 rounded-xl border border-border bg-white p-3 shadow-2xs">
                    <img
                      src={imageSrc}
                      alt={`Product ${index + 1}`}
                      className="h-16 w-16 shrink-0 rounded-lg border border-border object-cover"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-ink">
                        {item.image_file?.name || item.product_text || `Product ${index + 1} Image`}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {item.image_file
                          ? `${(item.image_file.size / (1024 * 1024)).toFixed(2)} MB · Ready to upload`
                          : "Attached product picture"}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <label className="cursor-pointer rounded-lg border border-border-strong bg-paper px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-paper/80">
                        Change
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleFileSelect(index, file);
                            e.target.value = "";
                          }}
                        />
                      </label>

                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-red-50 hover:text-red-600"
                        title="Remove picture"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-border-strong bg-white px-4 py-4 text-center transition-colors hover:border-brand-dark hover:bg-brand-tint/20">
                    <div className="flex items-center gap-2 text-xs font-semibold text-brand-dark">
                      <UploadCloud className="h-4 w-4" />
                      <span>Upload Picture for Product {index + 1}</span>
                    </div>
                    <p className="text-[11px] text-ink-muted">
                      Tap or drop customer&apos;s photo for this product (JPG, PNG, WebP)
                    </p>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileSelect(index, file);
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}
              </div>

              {/* Product Details */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <TextField
                  label="Category"
                  required
                  value={item.category_text}
                  onChange={(e) => updateItem(index, { category_text: e.target.value })}
                  error={errors?.[index]?.categoryText}
                  placeholder="e.g. Photo Frames, Cake Topper"
                />

                <TextField
                  label="Product"
                  required
                  value={item.product_text}
                  onChange={(e) => updateItem(index, { product_text: e.target.value })}
                  error={errors?.[index]?.productText}
                  placeholder="e.g. Round Topper, Name Board"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <TextField
                  label="Quantity"
                  required
                  type="number"
                  min={1}
                  value={item.quantity}
                  onChange={(e) => updateItem(index, { quantity: e.target.value })}
                />

                <TextField
                  label="Size"
                  value={item.size}
                  onChange={(e) => updateItem(index, { size: e.target.value })}
                  placeholder="e.g. 12 inch"
                />

                <TextField
                  label="Colour"
                  value={item.colour}
                  onChange={(e) => updateItem(index, { colour: e.target.value })}
                  placeholder="e.g. Natural Wood"
                />
              </div>

              <div>
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Customization Details
                </p>
                <CustomizationFields
                  fields={item.customization_data}
                  onChange={(fields) => updateItem(index, { customization_data: fields })}
                />
              </div>
            </div>
          </div>
        );
      })}

      <button
        type="button"
        onClick={addItem}
        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border-strong bg-white py-3.5 text-sm font-semibold text-brand-dark transition-colors hover:border-brand-dark hover:bg-brand-tint/30"
      >
        <Plus className="h-4 w-4" />
        Add another product
      </button>
    </div>
  );
}
