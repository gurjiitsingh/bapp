
"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import imageCompression from "browser-image-compression";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";

import { fetchProductStockById } from "@/app/(universal)/action/stock-finished/finshed-products/fetchProductStockById";
import { updateProductImage } from "@/app/(universal)/action/stock-finished/finshed-products/updateProductImage";

type Translation = {
  language: string;
  name: string;
};

type ProductTranslationData = {
  language1?: Translation;
  language2?: Translation;
};

type Props = {
  id: string;
  onClose: () => void;
};

export default function EditProduct({ id, onClose }: Props) {
  const router = useRouter();

  const [productName, setProductName] = useState("");
  const [oldImage, setOldImage] = useState("");

  const [language1, setLanguage1] = useState<Translation>({
    language: "",
    name: "",
  });

  const [language2, setLanguage2] = useState<Translation>({
    language: "",
    name: "",
  });

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [preview, setPreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // LOAD PRODUCT
  useEffect(() => {
    let cancelled = false;

    async function loadProduct() {
      setLoading(true);

      try {
        const product = await fetchProductStockById(id);

        if (!product) {
          toast.error("Product not found");
          onClose();
          return;
        }

        if (cancelled) return;

        const productData = product as typeof product & {
          translations?: ProductTranslationData;
        };

        setProductName(product.name || "");
        setOldImage(product.image || "");

        setLanguage1({
          language: productData.translations?.language1?.language || "",
          name: productData.translations?.language1?.name || "",
        });

        setLanguage2({
          language: productData.translations?.language2?.language || "",
          name: productData.translations?.language2?.name || "",
        });
      } catch (error) {
        console.error(error);
        toast.error("Failed to load product");
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    if (id) {
      loadProduct();
    } else {
      toast.error("Product ID is missing");
      setLoading(false);
    }

    return () => {
      cancelled = true;
    };
  }, [id, onClose]);

  // IMAGE SELECTION
  function handleImageChange(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image");
      event.target.value = "";
      return;
    }

    setSelectedImage(file);

    setPreview((previousPreview) => {
      if (previousPreview) {
        URL.revokeObjectURL(previousPreview);
      }

      return URL.createObjectURL(file);
    });
  }

  // CLEANUP IMAGE PREVIEW
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  // SAVE PRODUCT
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!id) {
      toast.error("Product ID is missing");
      return;
    }

    // Validate Language 1
    if (language1.name.trim() && !language1.language.trim()) {
      toast.error("Please enter the Language 1 name");
      return;
    }

    if (language1.language.trim() && !language1.name.trim()) {
      toast.error("Please enter the translated product name for Language 1");
      return;
    }

    // Validate Language 2
    if (language2.name.trim() && !language2.language.trim()) {
      toast.error("Please enter the Language 2 name");
      return;
    }

    if (language2.language.trim() && !language2.name.trim()) {
      toast.error("Please enter the translated product name for Language 2");
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();

      formData.append("id", id);

      // Compress and append image only when a new image is selected.
      if (selectedImage) {
        const compressedFile = await imageCompression(selectedImage, {
          maxWidthOrHeight: 500,
          maxSizeMB: 0.2,
          initialQuality: 0.8,
          useWebWorker: true,
        });

        formData.append("image", compressedFile);
      }

      const translations = {
        language1: {
          language: language1.language.trim(),
          name: language1.name.trim(),
        },
        language2: {
          language: language2.language.trim(),
          name: language2.name.trim(),
        },
      };

      formData.append("translations", JSON.stringify(translations));

      const result = await updateProductImage(formData);

      if (result?.errors) {
        toast.error(result.errors);
        return;
      }

      if (!result?.success) {
        toast.error("Product update failed");
        return;
      }

      toast.success("Product updated successfully");

      onClose();
      router.refresh();
    } catch (error) {
      console.error("Product update error:", error);
      toast.error("Failed to update product");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="py-10 text-center text-sm text-gray-500">
        Loading product...
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">

      {/* ENGLISH PRODUCT NAME */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          English Product Name
        </label>

        <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm">
          {productName}
        </div>
      </div>

      {/* LANGUAGE 1 */}
      <div className="space-y-3 rounded-xl border border-gray-200 p-4">
        <h3 className="text-sm font-semibold text-gray-800">
          Language 1
        </h3>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">
            Language Name
          </label>

          <input
            type="text"
            value={language1.language}
            onChange={(e) =>
              setLanguage1((prev) => ({
                ...prev,
                language: e.target.value,
              }))
            }
            placeholder="Example: Punjabi"
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-400"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">
            Translated Product Name
          </label>

          <input
            type="text"
            value={language1.name}
            onChange={(e) =>
              setLanguage1((prev) => ({
                ...prev,
                name: e.target.value,
              }))
            }
            placeholder="Enter translated product name"
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-400"
          />
        </div>
      </div>

      {/* LANGUAGE 2 */}
      <div className="space-y-3 rounded-xl border border-gray-200 p-4">
        <h3 className="text-sm font-semibold text-gray-800">
          Language 2
        </h3>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">
            Language Name
          </label>

          <input
            type="text"
            value={language2.language}
            onChange={(e) =>
              setLanguage2((prev) => ({
                ...prev,
                language: e.target.value,
              }))
            }
            placeholder="Example: Hindi, French, Spanish"
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-400"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium text-gray-600">
            Translated Product Name
          </label>

          <input
            type="text"
            value={language2.name}
            onChange={(e) =>
              setLanguage2((prev) => ({
                ...prev,
                name: e.target.value,
              }))
            }
            placeholder="Enter translated product name"
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm outline-none focus:border-blue-400"
          />
        </div>
      </div>

      {/* CURRENT IMAGE */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Current Image
        </label>

        {oldImage ? (
          <img
            src={oldImage}
            alt="Current product"
            className="h-32 w-32 rounded-lg border border-gray-200 object-contain"
          />
        ) : (
          <p className="text-sm text-gray-400">
            No existing image
          </p>
        )}
      </div>

      {/* NEW IMAGE */}
      <div>
        <label className="mb-2 block text-sm font-medium text-gray-700">
          Change Product Image (Optional)
        </label>

        <input
          type="file"
          accept="image/*"
          onChange={handleImageChange}
          className="w-full rounded-lg border border-gray-200 p-2 text-sm"
        />

        {preview && (
          <div className="mt-3">
            <p className="mb-2 text-xs font-medium text-gray-600">
              New Image Preview
            </p>

            <img
              src={preview}
              alt="New product preview"
              className="h-32 w-32 rounded-lg border border-gray-200 object-contain"
            />
          </div>
        )}
      </div>

      {/* ACTIONS */}
      <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isSubmitting}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="bg-blue-600 text-white hover:bg-blue-700"
        >
          {isSubmitting ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </form>
  );
}
