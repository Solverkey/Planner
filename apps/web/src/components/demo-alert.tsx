export function DemoAlert() {
  return (
    <div className="sticky top-0 left-0 right-0 flex flex-col border-warning/30 border-b bg-warning/10 px-4 py-3 text-center">
      <div className="flex flex-col items-center justify-center gap-2 text-sm text-warning-foreground sm:flex-row">
        <p>
          Este es un entorno de demostración. Todos los datos se borran
          automáticamente cada hora.
        </p>
      </div>
    </div>
  );
}
