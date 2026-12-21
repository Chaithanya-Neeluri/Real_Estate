// Submits a new owner property listing through the shared property form.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createPropertyApi } from "../services/propertyService";
import PropertyForm from "../components/PropertyForm";
import ToastNotification from "../components/ToastNotification";

function AddProperty() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState({ type: "", message: "" });

  const handleCreateProperty = async (formData) => {
    setSubmitting(true);
    try {
      await createPropertyApi(formData);
      setToast({
        type: "success",
        message: "Property submitted! Redirecting to My Properties...",
      });
      setTimeout(() => {
        navigate("/owner/properties", { replace: true });
      }, 900);
    } catch (error) {
      setToast({
        type: "error",
        message: error.response?.data?.message || "Failed to add property.",
      });
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <ToastNotification
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ type: "", message: "" })}
      />

      <div>
        <h2 className="text-lg font-semibold text-slate-900">Submit New Property</h2>
        <p className="text-sm text-slate-600">
          Fill in the details below. New submissions start with a pending approval status.
        </p>
      </div>

      <PropertyForm submitting={submitting} onSubmit={handleCreateProperty} />
    </div>
  );
}

export default AddProperty;
