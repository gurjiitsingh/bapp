
"use server";

import { adminDb } from "@/lib/firebaseAdmin";
import { upload, deleteImage } from "@/lib/cloudinary";
import { revalidatePath } from "next/cache";

function getCloudinaryPublicId(imageUrl: string): string {
  const cleanUrl = imageUrl.split("?")[0];
  const parts = cleanUrl.split("/");
  const fileName = parts.pop() || "";
  const folderName = parts.pop() || "";
  const publicFileName = fileName.replace(/\.[^/.]+$/, "");

  return folderName
    ? `${folderName}/${publicFileName}`
    : publicFileName;
}

export async function updateProductImage(formData: FormData) {
  let uploadedImageUrl = "";
  let firestoreCommitted = false;

  try {
    const id = String(formData.get("id") || "");
    const nameL1 = String(formData.get("nameL1") || "").trim();
    const nameL2 = String(formData.get("nameL2") || "").trim();
    const image = formData.get("image");

    console.log("========== PRODUCT UPDATE START ==========");
    console.log("Product ID:", id);
    console.log("Received nameL1:", nameL1);
    console.log("Received nameL2:", nameL2);
    console.log("Image received:", image instanceof File ? image.name : image);

    if (!id) {
      return { errors: "Product ID is required" };
    }

    if (image !== null && !(image instanceof File)) {
      return { errors: "Invalid image data" };
    }

    const productRef = adminDb.collection("products").doc(id);
    const stockRef = adminDb.collection("productStock").doc(id);

    const [productDoc, stockDoc] = await Promise.all([
      productRef.get(),
      stockRef.get(),
    ]);

    console.log("Product document exists:", productDoc.exists);
    console.log("ProductStock document exists:", stockDoc.exists);

    if (!productDoc.exists) {
      return { errors: "Product not found" };
    }

    const existingProduct = productDoc.data();
    const oldImageUrl = existingProduct?.image || "";

    let imageUrl = oldImageUrl;
    const newImageUploaded =
      image instanceof File && image.size > 0;

    console.log("New image uploaded:", newImageUploaded);
    console.log("Existing image URL:", oldImageUrl);

    if (newImageUploaded) {
      console.log("Uploading new image:", {
        name: image.name,
        type: image.type,
        size: image.size,
      });

      if (!image.type.startsWith("image/")) {
        return { errors: "Please select a valid image" };
      }

      imageUrl = await upload(image);

      console.log("Uploaded image URL:", imageUrl);

      if (!imageUrl) {
        return { errors: "Image upload failed" };
      }

      uploadedImageUrl = imageUrl;
    }

    const now = Date.now();
    const batch = adminDb.batch();

    // Update product document.
    const productUpdate: Record<string, any> = {
      nameL1,
      nameL2,
      updatedAt: new Date(),
    };

    if (newImageUploaded) {
      productUpdate.image = imageUrl;
    }

    batch.update(productRef, productUpdate);

    console.log("Product update prepared:", productUpdate);

    // Update productStock document.
    if (stockDoc.exists) {
      const stockUpdate: Record<string, any> = {
        nameL1,
        nameL2,
        updatedAt: now,
      };

      if (newImageUploaded) {
        stockUpdate.image = imageUrl;
      }

      batch.update(stockRef, stockUpdate);

      console.log("ProductStock update prepared:", stockUpdate);
    } else {
      console.log("ProductStock document not found. Skipping its update.");
    }

    // Update every stockLocation for this product.
    // IMPORTANT: This runs whether or not a new image was uploaded.
    const locationsSnapshot = await adminDb
      .collection("stockLocation")
      .where("productId", "==", id)
      .get();

    console.log("StockLocation documents found:", locationsSnapshot.size);

    locationsSnapshot.docs.forEach((doc) => {
      const existingLocation = doc.data();

      console.log("StockLocation before update:", {
        documentId: doc.id,
        productId: existingLocation.productId,
        nameL1: existingLocation.nameL1,
        nameL2: existingLocation.nameL2,
      });

      const locationUpdate: Record<string, any> = {
        nameL1,
        nameL2,
        updatedAt: now,
      };

      if (newImageUploaded) {
        locationUpdate.image = imageUrl;
      }

      batch.update(doc.ref, locationUpdate);

      console.log("StockLocation update prepared:", {
        documentId: doc.id,
        ...locationUpdate,
      });
    });

    // Create MAIN STORE location if missing.
    const mainLocationId = `${id}_STORE_MAIN`;

    const mainLocationRef = adminDb
      .collection("stockLocation")
      .doc(mainLocationId);

    const mainLocationExists = locationsSnapshot.docs.some(
      (doc) => doc.id === mainLocationId
    );

    console.log("MAIN STORE location exists:", mainLocationExists);

    if (!mainLocationExists) {
      const mainLocationData = {
        id: mainLocationId,
        productId: id,
        productName: existingProduct?.name || "",
        nameL1,
        nameL2,
        image: newImageUploaded
          ? imageUrl
          : existingProduct?.image || "",
        sellingPrice: existingProduct?.sellingPrice ?? 0,
        wholesalePrice: existingProduct?.wholesalePrice ?? 0,
        costPrice: existingProduct?.costPrice ?? 0,
        avgCost: existingProduct?.avgCost ?? 0,
        productMode: existingProduct?.productMode ?? "simple",
        locationType: "STORE",
        locationRef: "MAIN",
        quantity: 0,
        updatedAt: now,
      };

      batch.set(mainLocationRef, mainLocationData);

      console.log("MAIN STORE location creation prepared:", mainLocationData);
    }

    console.log("Committing Firestore batch...");

    await batch.commit();
    firestoreCommitted = true;

    console.log("Firestore batch committed successfully.");

    // Verify saved stockLocation translations.
    const verifyLocations = await adminDb
      .collection("stockLocation")
      .where("productId", "==", id)
      .get();

    console.log("========== STOCKLOCATION VERIFICATION ==========");
    console.log("Verified documents:", verifyLocations.size);

    verifyLocations.docs.forEach((doc) => {
      const data = doc.data();

      console.log("Saved StockLocation:", {
        documentId: doc.id,
        productId: data.productId,
        nameL1: data.nameL1,
        nameL2: data.nameL2,
      });
    });

    // Delete old image only after Firestore succeeds.
    if (
      newImageUploaded &&
      oldImageUrl &&
      oldImageUrl !== imageUrl &&
      !oldImageUrl.includes("/com.jpg")
    ) {
      try {
        await deleteImage(getCloudinaryPublicId(oldImageUrl));
        console.log("Old image deleted successfully.");
      } catch (error) {
        console.error("Old image deletion failed:", error);
      }
    }

    revalidatePath("/admin/stock-finished");
    revalidatePath("/admin/store-pos/products");

    console.log("========== PRODUCT UPDATE SUCCESS ==========");

    return {
      success: true,
      image: imageUrl,
      nameL1,
      nameL2,
    };
  } catch (error) {
    console.error("Product update failed:", error);

    // Only delete uploaded image if Firestore was not updated.
    if (uploadedImageUrl && !firestoreCommitted) {
      try {
        await deleteImage(getCloudinaryPublicId(uploadedImageUrl));
      } catch (deleteError) {
        console.error("New image cleanup failed:", deleteError);
      }
    }

    return {
      errors: "Failed to update product image and translations",
    };
  }
}
