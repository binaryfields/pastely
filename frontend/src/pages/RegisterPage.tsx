import { Link, useNavigate } from "react-router-dom";
import { RegisterForm } from "@/features/auth/components/RegisterForm";
import { Card, CardContent } from "@/shared/ui/card";

export function RegisterPage() {
  const navigate = useNavigate();

  const handleSuccess = () => {
    navigate("/", { replace: true });
  };

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center py-8">
      <div className="mb-6 flex flex-col items-center text-center">
        <span className="mb-4 grid size-11 place-items-center rounded-xl bg-primary font-mono text-base font-bold text-primary-foreground shadow-sm">
          {"{ }"}
        </span>
        <h1 className="font-display text-2xl font-bold tracking-tight">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Start sharing snippets in seconds.
        </p>
      </div>
      <Card>
        <CardContent>
          <RegisterForm onSuccess={handleSuccess} />
          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              to="/login"
              className="font-medium text-foreground underline decoration-primary underline-offset-4 hover:decoration-2"
            >
              Log in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
