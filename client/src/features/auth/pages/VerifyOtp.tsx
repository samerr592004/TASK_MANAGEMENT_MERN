import React, { useRef, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Formik, Form, FormikHelpers } from "formik";
import * as Yup from "yup";
import { Button } from "@/shared/components";
import { authService } from "../services/authService";
import { VerifyOtpPayload } from "../auth.types";
import { ROUTES } from "@/shared/constants";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

// Validation schema for OTP
const otpSchema = Yup.object().shape({
  otp: Yup.string()
    .length(6, "OTP must be 6 digits")
    .matches(/^[0-9]+$/, "OTP must contain only numbers")
    .required("OTP is required"),
});

export const VerifyOtp: React.FC = () => {
  const navigate = useNavigate();
  const [error, setError] = React.useState<string | null>(null);
  const email = sessionStorage.getItem("verifyEmail") || "";
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Redirect if no email to verify
  useEffect(() => {
    if (!email) {
      navigate(ROUTES.REGISTER);
    }
  }, [email, navigate]);

  const handleSubmit = async (
    values: { otp: string },
    { setSubmitting }: FormikHelpers<{ otp: string }>
  ) => {
    try {
      setError(null);
      const payload: VerifyOtpPayload = {
        email,
        otp: values.otp,
      };
      await authService.verifyOtp(payload);
      sessionStorage.removeItem("verifyEmail");
      navigate(ROUTES.LOGIN);
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : "Verification failed. Please try again.";
      setError(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  // Handle OTP input with auto-focus
  const handleOtpChange = (
    index: number,
    value: string,
    setFieldValue: (field: string, value: string) => void,
    currentOtp: string
  ) => {
    if (!/^[0-9]?$/.test(value)) return;

    const otpArray = currentOtp.split("");
    otpArray[index] = value;
    const newOtp = otpArray.join("");
    setFieldValue("otp", newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>,
    currentOtp: string,
    setFieldValue: (field: string, value: string) => void
  ) => {
    if (e.key === "Backspace" && !currentOtp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (
    e: React.ClipboardEvent,
    setFieldValue: (field: string, value: string) => void
  ) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6);
    if (/^[0-9]+$/.test(pastedData)) {
      setFieldValue("otp", pastedData.padEnd(6, ""));
      inputRefs.current[Math.min(pastedData.length, 5)]?.focus();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md animate-slide-up">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-xl bg-primary/10 text-primary mb-4">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">Verify your email</h1>
          <p className="text-muted-foreground mt-2">
            We sent a 6-digit code to{" "}
            <span className="font-medium text-foreground">{email}</span>
          </p>
        </div>

        {/* Form Card */}
        <div className="card-elevated p-6">
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
              {error}
            </div>
          )}

          <Formik
            initialValues={{ otp: "" }}
            validationSchema={otpSchema}
            onSubmit={handleSubmit}
          >
            {({ errors, touched, isSubmitting, values, setFieldValue }) => (
              <Form className="space-y-6">
                {/* OTP Input Grid */}
                <div className="form-field">
                  <label className="form-label text-center block">
                    Enter verification code
                  </label>
                  <div
                    className="flex gap-3 justify-center mt-3"
                    onPaste={(e) => handlePaste(e, setFieldValue)}
                  >
                    {Array.from({ length: 6 }).map((_, index) => (
                      <input
                        key={index}
                        ref={(el) => (inputRefs.current[index] = el)}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={values.otp[index] || ""}
                        onChange={(e) =>
                          handleOtpChange(index, e.target.value, setFieldValue, values.otp)
                        }
                        onKeyDown={(e) =>
                          handleKeyDown(index, e, values.otp, setFieldValue)
                        }
                        className={cn(
                          "w-12 h-14 text-center text-xl font-semibold rounded-lg border bg-background",
                          "transition-all duration-200",
                          "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1",
                          touched.otp && errors.otp
                            ? "border-destructive"
                            : "border-input hover:border-muted-foreground/50"
                        )}
                      />
                    ))}
                  </div>
                  {touched.otp && errors.otp && (
                    <p className="form-error text-center mt-2">{errors.otp}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  isLoading={isSubmitting}
                  rightIcon={<ArrowRight className="w-4 h-4" />}
                >
                  Verify Email
                </Button>
              </Form>
            )}
          </Formik>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Didn't receive the code?{" "}
            <button className="text-primary font-medium hover:underline">
              Resend
            </button>
          </div>

          <div className="mt-4 text-center">
            <Link
              to={ROUTES.REGISTER}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              ← Back to registration
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VerifyOtp;
