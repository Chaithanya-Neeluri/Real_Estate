// Loads an existing owner listing and saves changes through the shared property form.
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getPropertyByIdApi, updatePropertyApi } from "../services/propertyService";
import PropertyForm from "../components/PropertyForm";
import LoadingSpinner from "../components/LoadingSpinner";
import ToastNotification from "../components/ToastNotification";

function EditProperty() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState({ type: "", message: "" });

  useEffect(() => {
    const loadProperty = async () => {
      setLoading(true);
      try {
        const data = await getPropertyByIdApi(id);
        setProperty(data.property);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load property details."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProperty();
  }, [id]);

  const handleUpdateProperty = async (formData) => {
    setSubmitting(true);
    try {
      const data = await updatePropertyApi(id, formData);
      setToast({
        type: "success",
        message: data.message || "Property updated! Redirecting...",
      });
      setTimeout(() => {
        navigate("/owner/properties", { replace: true });
      }, 900);
    } catch (err) {
      setToast({
        type: "error",
        message: err.response?.data?.message || "Failed to update property.",
      });
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading property details..." />;
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-xl border border-red-200 p-6">
        <h2 className="text-base font-semibold text-[#DC2626]">
          Unable to load property
        </h2>
        <p className="text-sm text-slate-600 mt-1">{error}</p>
        <button
          type="button"
          onClick={() => navigate("/owner/properties")}
          className="mt-4 px-4 py-2 rounded-lg bg-[#172554] text-white text-sm font-medium cursor-pointer"
        >
          Back to My Properties
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-4">
      <ToastNotification
        type={toast.type}
        message={toast.message}
        onClose={() => setToast({ type: "", message: "" })}
      />

      <div>
        <h2 className="text-lg font-semibold text-slate-900">Edit Property</h2>
        <p className="text-sm text-slate-600">
          Update your property details below. Owner ID and approval status are managed by the system.
        </p>
      </div>

      <PropertyForm
        initialData={property}
        isEdit
        submitting={submitting}
        onSubmit={handleUpdateProperty}
      />
    </div>
  );
}

export default EditProperty;
