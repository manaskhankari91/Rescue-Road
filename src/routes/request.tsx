import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { AlertCircle, ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { AppShell, SectionHeading } from "@/components/layout/AppShell";
import { LocationCard } from "@/components/rescue/LocationCard";
import { PriorityPicker } from "@/components/rescue/PriorityPicker";
import { ProblemPicker } from "@/components/rescue/ProblemPicker";
import { RequestSummary } from "@/components/rescue/RequestSummary";
import { ServiceCard } from "@/components/rescue/ServiceCard";
import { ServiceIcon } from "@/components/rescue/service-icons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { PROBLEM_OPTIONS, SERVICES, VEHICLE_TYPES, getService } from "@/data/mock";
import { useRescue } from "@/lib/rescue-store";
import { isValidRegistration, sanitizeText } from "@/lib/sanitize";
import type { VehicleType } from "@/types/rescue";

export const Route = createFileRoute("/request")({
  head: () => ({
    meta: [
      { title: "Request roadside assistance — RescueRoad" },
      {
        name: "description",
        content:
          "Pick your roadside service, confirm your breakdown location and vehicle, describe the problem and get matched with a nearby verified helper.",
      },
      { property: "og:title", content: "Request roadside assistance — RescueRoad" },
      {
        property: "og:description",
        content: "Confirm your location and vehicle, then request a nearby verified roadside helper.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RequestFlow,
});

function Section({
  title,
  description,
  children,
  delay = 0,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: reduce ? 0 : delay, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-3"
    >
      <SectionHeading title={title} {...(description ? { description } : {})} />
      {children}
    </motion.section>
  );
}

function RequestFlow() {
  const reduce = useReducedMotion();
  const navigate = useNavigate();
  const {
    location,
    selectedService,
    selectService,
    vehicle,
    setVehicle,
    problem,
    setProblem,
    problemType,
    setProblemType,
    priority,
    setPriority,
    createRequest,
    isServiceActive,
  } = useRescue();

  const [changingService, setChangingService] = useState(!selectedService);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [vehicleType, setVehicleType] = useState<VehicleType>(vehicle?.vehicleType ?? "car");
  const [make, setMake] = useState(vehicle?.make ?? "");
  const [model, setModel] = useState(vehicle?.model ?? "");
  const [plate, setPlate] = useState(vehicle?.plate ?? "");

  const problemOptions = useMemo(
    () => (selectedService ? PROBLEM_OPTIONS[selectedService] : []),
    [selectedService],
  );

  async function submit() {
    if (!selectedService) {
      setError("Choose the kind of help you need.");
      setChangingService(true);
      return;
    }
    if (!isServiceActive(selectedService)) {
      setError("This service is currently unavailable. Please choose another service.");
      setChangingService(true);
      return;
    }
    if (!location.label.trim()) {
      setError("Confirm your location so we know where to send help.");
      return;
    }
    if (!problemType) {
      setError("Tell us what's wrong so the right helper is sent.");
      return;
    }
    if (plate.trim() && !isValidRegistration(plate)) {
      setError("Enter a valid registration number, e.g. MH12 AB 1234.");
      return;
    }
    setError(null);
    setSubmitting(true);
    const vehicleDetails = {
      vehicleType,
      make: sanitizeText(make, 40),
      model: sanitizeText(model, 40),
      plate: sanitizeText(plate, 16).toUpperCase(),
    };
    setVehicle(vehicleDetails);
    const request = createRequest({
      serviceType: selectedService,
      problemType,
      problemDescription: problem,
      priority,
      vehicleDetails,
    });
    toast.success("Request created", { description: `Request ${request.id} is now searching.` });
    await new Promise((resolve) => setTimeout(resolve, reduce ? 100 : 500));
    navigate({ to: "/searching" });
  }

  const service = selectedService ? getService(selectedService) : null;

  return (
    <AppShell>
      <div className="mx-auto max-w-2xl pb-32 md:pb-8">
        <Button
          variant="ghost"
          className="mb-2 rounded-xl font-semibold"
          onClick={() => navigate({ to: "/" })}
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back
        </Button>

        <div className="space-y-7">
          <Section title="What do you need help with?">
            <AnimatePresence mode="wait" initial={false}>
              {service && !changingService ? (
                <motion.div
                  key="selected"
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  {...(reduce ? {} : { exit: { opacity: 0, y: -10 } })}
                  transition={{ duration: 0.25 }}
                  className="flex items-center gap-4 rounded-3xl border border-accent bg-accent/10 p-4 shadow-card"
                >
                  <span className="gradient-accent flex size-12 shrink-0 items-center justify-center rounded-2xl">
                    <ServiceIcon type={service.type} className="size-6 text-accent-foreground" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-base font-bold">{service.name}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {service.tagline} · {service.eta}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    className="h-10 shrink-0 rounded-xl font-semibold"
                    onClick={() => setChangingService(true)}
                  >
                    Change
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  key="grid"
                  initial={reduce ? false : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  {...(reduce ? {} : { exit: { opacity: 0, y: -10 } })}
                  transition={{ duration: 0.25 }}
                  className="grid grid-cols-2 gap-3 sm:grid-cols-3"
                >
                  {SERVICES.map((item, index) => (
                    <ServiceCard
                      key={item.type}
                      service={item}
                      index={index}
                      unavailable={!isServiceActive(item.type)}
                      selected={selectedService === item.type}
                      onSelect={(next) => {
                        selectService(next.type);
                        setProblemType(null);
                        setChangingService(false);
                        setError(null);
                      }}
                    />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </Section>

          <Section
            title="Confirm your location"
            description="Helpers are dispatched to this exact pickup point."
            delay={0.05}
          >
            <LocationCard />
          </Section>

          <Section
            title="Vehicle details"
            description="Optional, but it helps your helper arrive prepared."
            delay={0.1}
          >
            <div className="space-y-4 rounded-3xl border border-border bg-card p-4 shadow-card sm:p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="vehicle-type">Vehicle type</Label>
                  <Select
                    value={vehicleType}
                    onValueChange={(value) => setVehicleType(value as VehicleType)}
                  >
                    <SelectTrigger id="vehicle-type" className="h-12 w-full rounded-xl">
                      <SelectValue placeholder="Select vehicle type" />
                    </SelectTrigger>
                    <SelectContent>
                      {VEHICLE_TYPES.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="brand">Vehicle brand</Label>
                  <Input
                    id="brand"
                    value={make}
                    onChange={(event) => setMake(event.target.value)}
                    placeholder="e.g. Tata, Hyundai, Honda"
                    className="h-12 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="model">Vehicle model</Label>
                  <Input
                    id="model"
                    value={model}
                    onChange={(event) => setModel(event.target.value)}
                    placeholder="e.g. Nexon, Activa, Creta"
                    className="h-12 rounded-xl"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="plate">Registration number</Label>
                  <Input
                    id="plate"
                    value={plate}
                    onChange={(event) => setPlate(event.target.value.toUpperCase())}
                    placeholder="MH 12 AB 1234"
                    className="h-12 rounded-xl"
                  />
                </div>
              </div>
            </div>
          </Section>

          <Section title="What's wrong?" description="Pick the closest match — one tap is enough." delay={0.15}>
            {selectedService ? (
              <ProblemPicker
                options={problemOptions}
                value={problemType}
                onChange={(option) => {
                  setProblemType(option);
                  setError(null);
                }}
              />
            ) : (
              <p className="rounded-2xl border border-dashed border-border bg-card p-4 text-sm text-muted-foreground">
                Select a service above to see quick problem options.
              </p>
            )}
            <div className="space-y-2 pt-2">
              <Label htmlFor="problem">Describe the problem (optional)</Label>
              <Textarea
                id="problem"
                value={problem}
                onChange={(event) => setProblem(event.target.value)}
                rows={3}
                placeholder="Tell the helper what happened..."
                className="rounded-2xl"
              />
            </div>
          </Section>

          <Section title="How urgent is this?" delay={0.2}>
            <PriorityPicker value={priority} onChange={setPriority} />
          </Section>

          {selectedService ? (
            <Section title="Review your request" delay={0.25}>
              <RequestSummary
                serviceType={selectedService}
                location={location}
                vehicle={{ vehicleType, make, model, plate }}
                problemType={problemType}
                priority={priority}
              />
            </Section>
          ) : null}

          <AnimatePresence>
            {error ? (
              <motion.p
                initial={reduce ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                {...(reduce ? {} : { exit: { opacity: 0 } })}
                role="alert"
                className="flex items-center gap-2 rounded-2xl border border-destructive/40 bg-destructive/10 p-3 text-sm font-semibold text-destructive"
              >
                <AlertCircle className="size-4" aria-hidden="true" />
                {error}
              </motion.p>
            ) : null}
          </AnimatePresence>

          <div className="hidden md:block">
            <FindHelpButton onClick={submit} submitting={submitting} />
          </div>
        </div>
      </div>

      {/* Mobile sticky CTA */}
      <div className="fixed inset-x-0 bottom-[66px] z-30 border-t border-border bg-card/95 p-3 backdrop-blur md:hidden">
        <FindHelpButton onClick={submit} submitting={submitting} />
      </div>
    </AppShell>
  );
}

function FindHelpButton({
  onClick,
  submitting,
}: {
  onClick: () => void;
  submitting: boolean;
}) {
  return (
    <Button
      onClick={onClick}
      disabled={submitting}
      className="gradient-accent h-14 w-full rounded-2xl text-base font-bold text-accent-foreground shadow-glow transition-transform active:scale-[0.99]"
    >
      {submitting ? (
        <>
          <Loader2 className="size-5 animate-spin" aria-hidden="true" />
          Creating request…
        </>
      ) : (
        <>
          Find Help Now
          <ArrowRight className="size-5" aria-hidden="true" />
        </>
      )}
    </Button>
  );
}
