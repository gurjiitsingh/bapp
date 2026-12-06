
"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import imageCompression from "browser-image-compression";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";

import { fetchProductStockById } from "@/app/(universal)/action/stock-finished/finshed-products/fetchProductStockById";
import { updateProductImage } from "@/app/(universal)/action/stock-finished/finshed-products/updateProductImage";

 

type Props = {
  id: string;
  onClose: () => void;
};

export default function EditProduct({ id, onClose }: Props) {
  const router = useRouter();

  const [productName, setProductName] = useState("");
  const [language1, setLanguage1] = useState("");
  const [language2, setLanguage2] = useState("");

  const [oldImage, setOldImage] = useState("");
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

       setProductName(product.name || "");
setOldImage(product.image || "");

setLanguage1(product.nameL1 || "");
setLanguage2(product.nameL2 || "");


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

    setIsSubmitting(true);

    try {
      const formData = new FormData();

      formData.append("id", id);

      // Compress and append image only if a new image is selected.
      if (selectedImage) {
        const compressedFile = await imageCompression(selectedImage, {
          maxWidthOrHeight: 500,
          maxSizeMB: 0.2,
          initialQuality: 0.8,
          useWebWorker: true,
        });

        formData.append("image", compressedFile);
      }

formData.append("nameL1", language1.trim());
formData.append("nameL2", language2.trim());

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
    <form onSubmit={handleSubmit} className="space-y-4">

      {/* PRODUCT NAME FIELDS */}
      <div className="space-y-3">

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Product Name (English)
          </label>

          <input
            type="text"
            value={productName}
            readOnly
            className="w-full rounded-lg border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-600 outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Language 1
          </label>

          <input
            type="text"
            value={language1}
            onChange={(e) => setLanguage1(e.target.value)}
            placeholder="Enter product name"
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-400"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-700">
            Language 2
          </label>

          <input
            type="text"
            value={language2}
            onChange={(e) => setLanguage2(e.target.value)}
            placeholder="Enter product name"
            className="w-full rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-400"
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
            className="h-28 w-28 rounded-lg border border-gray-200 object-contain"
          />
        ) : (
          <p className="text-sm text-gray-400">No existing image</p>
        )}
      </div>

      {/* CHANGE IMAGE */}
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
          <img
            src={preview}
            alt="New product preview"
            className="mt-3 h-28 w-28 rounded-lg border border-gray-200 object-contain"
          />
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
