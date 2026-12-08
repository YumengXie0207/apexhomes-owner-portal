import { Icon } from "@/components/icons";
import { RemoveFloorplanButton } from "@/components/remove-floorplan-button";
import { money } from "@/lib/format";
import { getFloorplans } from "@/lib/store";

export default function FloorplansPage() {
  const floorplans = getFloorplans();

  return (
    <div className="py-6">
      <div className="stagger">
        <h1 className="font-display text-[30px] font-semibold leading-tight text-ink sm:text-[34px]">
          Saved Floorplans
        </h1>
        <p className="mt-1.5 max-w-xl text-[15px] text-ink-2">
          The ADU designs you saved from apexhomesadu.com. Pick up where you left
          off, or explore more.
        </p>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {floorplans.map((plan) => (
          <div
            key={plan.id}
            className="group flex flex-col overflow-hidden rounded-[18px] border border-line bg-surface shadow-luxsm transition hover:-translate-y-0.5 hover:shadow-lux"
          >
            <div className="relative h-44 w-full overflow-hidden bg-surface2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={plan.image}
                alt={plan.name}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute left-3 top-3 rounded-full bg-bg/85 px-2.5 py-1 text-[11px] font-medium text-ink backdrop-blur">
                {plan.tag}
              </span>
            </div>

            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-display text-xl font-medium text-ink">
                    {plan.name}
                  </h3>
                  <div className="mt-1 text-[13px] text-ink-2">
                    {plan.beds} bd · {plan.baths}
                    {" ba · "}
                    {plan.sqft.toLocaleString("en-US")} sq ft
                  </div>
                </div>
                <RemoveFloorplanButton id={plan.id} />
              </div>

              <div className="mt-3 text-[13px] text-ink-3">
                {"From "}
                <span className="font-semibold text-gold-deep">
                  {money(plan.priceFrom)}
                </span>
              </div>

              <div className="mt-4 flex items-center gap-2">
                <a
                  href="#"
                  className="flex-1 rounded-xl bg-gradient-to-br from-gold-bright to-gold-deep py-2.5 text-center text-[13px] font-bold text-onGold shadow-goldglow transition hover:-translate-y-0.5"
                >
                  Resume design
                </a>
                <a
                  href="#"
                  className="rounded-xl border border-line px-4 py-2.5 text-[13px] font-medium text-ink-2 transition hover:border-lineStrong hover:text-ink"
                >
                  Details
                </a>
              </div>
            </div>
          </div>
        ))}

        <a
          href="#"
          className="grid min-h-[260px] place-items-center rounded-[18px] border-[1.5px] border-dashed border-lineStrong p-8 text-center transition hover:border-gold/60 hover:bg-gold/[0.05]"
        >
          <div>
            <span className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-gold/10 text-gold">
              <Icon.plus className="h-[22px] w-[22px]" />
            </span>
            <b className="block text-[15px] font-semibold text-ink">
              Explore more floorplans
            </b>
            <small className="mt-1 block max-w-[200px] text-[12.5px] text-ink-3">
              Browse the full ApexHomes ADU catalog and save your favorites here.
            </small>
          </div>
        </a>
      </div>
    </div>
  );
}
