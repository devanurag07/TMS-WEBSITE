"use client";

import Image, { StaticImageData } from "next/image";
import { Fragment, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Typography } from "@/components/typography/typography";

import pilot1 from "@/assets/pilot-deployments/1.jpg";
import pilot2 from "@/assets/pilot-deployments/2.jpg";
import pilot3 from "@/assets/pilot-deployments/3.jpg";
import pilot4 from "@/assets/pilot-deployments/4.jpg";
import pilot5 from "@/assets/pilot-deployments/5.jpg";

import ops6 from "@/assets/current-operations/6.jpg";
import ops7 from "@/assets/current-operations/7.jpg";
import ops8 from "@/assets/current-operations/8.jpg";
import ops9 from "@/assets/current-operations/9.jpg";
import ops10 from "@/assets/current-operations/10.jpg";
import ops11 from "@/assets/current-operations/11.jpg";
import ops12 from "@/assets/current-operations/12.jpeg";
import ops13 from "@/assets/current-operations/13.png";
import aure_salon from "@/assets/current-operations/aure-salon.jpeg";
import hairMasterSalon from "@/assets/current-operations/hairmaster-salon.jpeg";
import luca_piattelli from "@/assets/current-operations/luca-piattelli.jpeg";
import andham_salon from "@/assets/current-operations/ANDHAM-SALON.jpeg";
import qatarSalon from "@/assets/current-operations/qatar.jpeg";
import puneSalon from "@/assets/current-operations/pune.jpeg";
import hipsterSalon from "@/assets/current-operations/hipster.jpeg";
import shivanjaliSalon from "@/assets/current-operations/shivanjali.jpeg";
import lanovaSalon from "@/assets/current-operations/lanova.jpeg";
import artistSalon from "@/assets/current-operations/artist-salon.jpeg";
import artistSalonGurgaon from "@/assets/current-operations/artist-salon-1.jpeg";
import rajulsNashik from "@/assets/current-operations/rajuls-nashik.jpeg";
import playSalon from "@/assets/current-operations/PLAY-SALON.jpeg";
import natTirunelveli from "@/assets/current-operations/NAT-TIRUNELVELI.jpeg";
import natCoimbatore from "@/assets/current-operations/NAT-COIMBATORE.jpeg";
import natKozhikode from "@/assets/current-operations/NAT-KOZHIKODE.jpeg";
import prismaaKolkata from "@/assets/current-operations/PRISMAA-KOLKATA.jpeg";
import natBangalore from "@/assets/current-operations/NAT-BANGLORE.jpeg";
import bespokeSalon from "@/assets/current-operations/BESPOKE.jpeg";
import natChennai from "@/assets/current-operations/NAT-CHENNAI.jpeg";
import mirrarSalon from "@/assets/current-operations/RANIWALA JEWELLERY.jpeg";
import marcSalon from "@/assets/current-operations/MARC-SALON.jpeg";
import orumSalon from "@/assets/current-operations/ORUM.jpeg";
import jawedHabibSalon from "@/assets/current-operations/jawed_habib.jpeg";
import portfolioMalviyaNagar from "@/assets/current-operations/portfolio_malviya_nagar.jpeg";
import portfolioPanchsheelEnclave from "@/assets/current-operations/portfolio_panchsheel_enclave.jpeg";
import portfolioSafdarjungEnclave from "@/assets/current-operations/portfolio_safdarjung_enclave.jpeg";
import lushangAesthetics from "@/assets/current-operations/lushang_ashetics_lohit.jpeg";
import blowoutSalon from "@/assets/current-operations/blowout_salon_banglore.jpeg";
import kteisGreece from "@/assets/current-operations/KTEIS-GREECE.jpeg";
import dcubeSalon from "@/assets/current-operations/DCUBE-SALON.jpeg";
import trimXSalon from "@/assets/current-operations/TrimX.jpeg";
import francisBeautyKuwait from "@/assets/current-operations/francis-beauty-kuwait.jpg";
import duskSalonJaipur from "@/assets/current-operations/dusk-salon-jaipur.jpg";
import makeupChemistryVijayawada from "@/assets/current-operations/makeup-chemistry-vijayawada.jpeg";
import delnaazNaviMumbai from "@/assets/current-operations/delnaaz-navi-mumbai.jpeg";
import svsdmSalonVijayawada from "@/assets/current-operations/svsdm-salon-vijayawada.jpeg";
import naturalsAundhPune from "@/assets/current-operations/naturals-aundh-pune.jpeg";
import fawnSalonJabalpur from "@/assets/current-operations/fawn-salon-jabalpur.jpeg";
import airaSalonMangalore from "@/assets/current-operations/aira-salon-mangalore.jpeg";
import amiroSalonSurat from "@/assets/current-operations/amiro-salon-surat.jpeg";
import sigmaDisplayPune from "@/assets/current-operations/sigma-display-pune.jpeg";
import naturalsNxtKollam from "@/assets/current-operations/naturals-nxt-kollam.jpeg";
import trendzLuxeDimapur from "@/assets/current-operations/trendz-luxe-dimapur.jpeg";
import lsSalonAcademyAhmedabad from "@/assets/current-operations/ls-salon-academy-ahmedabad.jpeg";
import tejBeautyCafeKenya from "@/assets/current-operations/tej-beauty-cafe-kenya.jpeg";
import naturalsNxtBtmLayout from "@/assets/current-operations/naturals-nxt-btm-layout.jpeg";
import naturalsNxtTambaram from "@/assets/current-operations/naturals-nxt-tambaram.jpeg";
import ilLussoGreece from "@/assets/current-operations/il-lusso-greece.jpeg";
import theMostCareGreece from "@/assets/current-operations/the-most-care-greece.jpeg";
import jSalonAnanthapur from "@/assets/current-operations/j-salon-ananthapur.jpeg";
import page3Kochi from "@/assets/current-operations/page3-kochi.jpeg";
import headzoneHaridwar from "@/assets/current-operations/headzone-haridwar.jpeg";
import hoorSalonPathankot from "@/assets/current-operations/hoor-salon-pathankot-mirror.jpeg";
import luxeLotusKozhikode from "@/assets/current-operations/luxe-lotus-kozhikode.jpeg";
//comment
const PREVIEW_COUNT = 7;
// On phones, show 3 cards and use the 4th slot for "Show more".
const MOBILE_PREVIEW_COUNT = 3;

type DeploymentItem = {
  id: number;
  image: StaticImageData;
  name: string;
  location: string;
  isUpcoming?: boolean;
  featured?: boolean;
};

type DeploymentRegion = {
  title: string;
  states: string[];
  items: DeploymentItem[];
};

function sortDeployments(items: DeploymentItem[]): DeploymentItem[] {
  const operational = items.filter((item) => !item.isUpcoming);
  const upcoming = items.filter((item) => item.isUpcoming);
  return [...operational, ...upcoming];
}

function formatRegionHeading(title: string, states: string[]) {
  return `${title} — (${states.join(", ")})`;
}

const pilotDeployments: DeploymentItem[] = [
  { id: 1, image: pilot1, name: "Eternal Salon", location: "Pune" },
  { id: 2, image: pilot2, name: "Page 3 Luxury Salon", location: "Hyderabad" },
  { id: 3, image: pilot3, name: "Page 3 Luxury Salon", location: "Hyderabad" },
  { id: 4, image: pilot4, name: "LOOKS Privé", location: "Delhi" },
  { id: 5, image: pilot5, name: "LOOKS Salon", location: "Delhi" },
];

// code matches the flag file in public/flags
const internationalCountries = [
  { name: "Italy", code: "it" },
  { name: "Greece", code: "gr" },
  { name: "Qatar", code: "qa" },
  { name: "Kuwait", code: "kw" },
  { name: "Kenya", code: "ke" },
  { name: "UAE", code: "ae" },
  { name: "Israel", code: "il" },
];

const internationalOperations: DeploymentItem[] = [
  {
    id: 11,
    image: ops11,
    name: "Maletti S.P.A.",
    location: "Reggio Emilia",
    featured: true,
  },
  {
    id: 14,
    image: qatarSalon,
    name: "Diva Lounge Spa",
    location: "Doha",
    featured: false,
  },
  {
    id: 28,
    image: francisBeautyKuwait,
    name: "Francis Beauty",
    location: "Kuwait",
  },
  {
    id: 32,
    image: kteisGreece,
    name: "Kteis Hair IKE",
    location: "Thessaloniki",
  },
  {
    id: 65,
    image: tejBeautyCafeKenya,
    name: "Tej Beauty Café",
    location: "Kenya",
  },  {
    id: 81,
    image: ilLussoGreece,
    name: "Il Lusso Salon",
    location: "Greece",
  },
  {
    id: 83,
    image: theMostCareGreece,
    name: "The Most Care",
    location: "Greece",
  },
  {
    id: 91,
    image: ops12,
    name: "Elektra Beauty Room",
    location: "Greece",
    isUpcoming: true,
  },
  {
    id: 95,
    image: ops12,
    name: "Prelook",
    location: "Israel",
    isUpcoming: true,
  },
];

const domesticRegions: DeploymentRegion[] = [
  {
    title: "North",
    states: [
      "Delhi",
      "Uttar Pradesh",
      "Chandigarh",
      "Punjab",
      "Haryana",
      "Rajasthan",
      "Jammu & Kashmir",
      "Uttarakhand",
    ],
    items: [
      { id: 10, image: ops10, name: "Diona Artisan Salon", location: "Noida" },
      { id: 7, image: ops7, name: "CLNZ Salon", location: "New Delhi" },
      { id: 13, image: ops13, name: "Luca Piattelli", location: "New Delhi" },
      {
        id: 17,
        image: hairMasterSalon,
        name: "Hair Masters Salon",
        location: "Chandigarh",
      },
      {
        id: 22,
        image: artistSalon,
        name: "Artist Salon",
        location: "Zirakpur",
      },
      {
        id: 30,
        image: artistSalonGurgaon,
        name: "Artist Salon",
        location: "Gurgaon",
      },
      {
        id: 29,
        image: portfolioMalviyaNagar,
        name: "Portfolio Salon",
        location: "Malviya Nagar",
      },
      {
        id: 54,
        image: portfolioPanchsheelEnclave,
        name: "Portfolio Salon",
        location: "Panchsheel Enclave",
      },
      {
        id: 57,
        image: portfolioSafdarjungEnclave,
        name: "Portfolio Salon",
        location: "Safdarjung Enclave",
      },
      {
        id: 35,
        image: duskSalonJaipur,
        name: "Dusk Salon",
        location: "Jaipur",
      },
      {
        id: 69,
        image: headzoneHaridwar,
        name: "Head Zone Salon",
        location: "Haridwar",
      },
      {
        id: 82,
        image: hoorSalonPathankot,
        name: "Hoor Salon",
        location: "Pathankot",
      },
      {
        id: 85,
        image: ops12,
        name: "24 Society",
        location: "Varanasi",
        isUpcoming: true,
      },
    ],
  },
  {
    title: "South",
    states: [
      "Karnataka",
      "Andhra Pradesh",
      "Kerala",
      "Tamil Nadu",
      "Telangana",
    ],
    items: [
      { id: 8, image: ops8, name: "Cut & Style Salon", location: "Bengaluru" },
      {
        id: 23,
        image: andham_salon,
        name: "Andham Salon",
        location: "Vuyyuru",
      },
      { id: 24, image: aure_salon, name: "Aure Salon", location: "Kochi" },
      {
        id: 41,
        image: natTirunelveli,
        name: "Naturals NXT",
        location: "Tirunelveli",
      },
      {
        id: 49,
        image: dcubeSalon,
        name: "DCUBE Salon",
        location: "Chalakudy",
      },
      {
        id: 42,
        image: natChennai,
        name: "Naturals Signature",
        location: "Chennai",
      },
      { id: 43, image: natKozhikode, name: "PAGE 3", location: "Kozhikode" },
      {
        id: 45,
        image: natCoimbatore,
        name: "Naturals Signature",
        location: "Coimbatore",
      },
      {
        id: 46,
        image: natBangalore,
        name: "Naturals Signature",
        location: "Bengaluru",
      },
      { id: 49, image: bespokeSalon, name: "BE-SPOKE", location: "Chennai" },
      { id: 15, image: playSalon, name: "Play Salon", location: "Bengaluru" },
      { id: 52, image: orumSalon, name: "ORUM", location: "Hyderabad" },
      {
        id: 40,
        image: blowoutSalon,
        name: "Blowout Salon",
        location: "Bengaluru",
      },
      {
        id: 47,
        image: page3Kochi,
        name: "PAGE 3",
        location: "Kochi",
      },
      {
        id: 58,
        image: ops12,
        name: "Naturals",
        location: "Kayamkulam",
        isUpcoming: true,
      },
      {
        id: 60,
        image: ops12,
        name: "Naturals",
        location: "Chalakudy",
        isUpcoming: true,
      },
      {
        id: 62,
        image: ops12,
        name: "Wings Styling Centre",
        location: "Kozikode",
        isUpcoming: true,
      },
      {
        id: 77,
        image: luxeLotusKozhikode,
        name: "Luxe Lotus",
        location: "Kozhikode",
      },
      {
        id: 68,
        image: jSalonAnanthapur,
        name: "J Salon",
        location: "Ananthapur",
      },
      {
        id: 63,
        image: svsdmSalonVijayawada,
        name: "SVSDM Studios",
        location: "Vijayawada",
      },
      {
        id: 71,
        image: airaSalonMangalore,
        name: "Aira Salon",
        location: "Mangalore",
      },
      {
        id: 74,
        image: naturalsNxtKollam,
        name: "Naturals NXT",
        location: "Kollam",
      },
      {
        id: 75,
        image: naturalsNxtBtmLayout,
        name: "Naturals NXT",
        location: "BTM Layout, Bengaluru",
      },
      {
        id: 76,
        image: naturalsNxtTambaram,
        name: "Naturals NXT",
        location: "Tambaram, Chennai",
      },
      {
        id: 87,
        image: ops12,
        name: "Unique Hair Stylish Salon",
        location: "Kanniyakumari",
        isUpcoming: true,
      },
      {
        id: 89,
        image: ops12,
        name: "Naturals",
        location: "Hyderabad",
        isUpcoming: true,
      },
      {
        id: 92,
        image: ops12,
        name: "Athma Salon",
        location: "Hyderabad",
        isUpcoming: true,
      },
      {
        id: 93,
        image: ops12,
        name: "Naturals NXT",
        location: "Bengaluru",
        isUpcoming: true,
      },
      {
        id: 94,
        image: ops12,
        name: "Ben & Bens",
        location: "Iritty",
        isUpcoming: true,
      },
    ],
  },
  {
    title: "Center-West",
    states: ["Madhya Pradesh", "Maharashtra", "Gujarat"],
    items: [
      { id: 6, image: ops6, name: "RC Studios", location: "Bhopal" },
      {
        id: 21,
        image: luca_piattelli,
        name: "Luca Piattelli",
        location: "Mumbai",
      },
      {
        id: 20,
        image: puneSalon,
        name: "The Little Hair Salon",
        location: "Pune",
      },
      {
        id: 12,
        image: lanovaSalon,
        name: "La Nova Salon",
        location: "Ahmedabad",
      },
      {
        id: 84,
        image: lsSalonAcademyAhmedabad,
        name: "LS Salon Academy",
        location: "Ahmedabad",
      },
      { id: 14, image: hipsterSalon, name: "Hipster Salon", location: "Thane" },
      {
        id: 18,
        image: shivanjaliSalon,
        name: "Shivanjali Wellness",
        location: "Bhavnagar",
      },
      {
        id: 34,
        image: rajulsNashik,
        name: "Rajuls Belleza",
        location: "Nashik",
      },
      {
        id: 70,
        image: naturalsAundhPune,
        name: "Naturals",
        location: "Aundh, Pune",
      },
      {
        id: 36,
        image: ops12,
        name: "Delnaaz",
        location: "Sambhajinagar",
        isUpcoming: true,
      },
      {
        id: 37,
        image: delnaazNaviMumbai,
        name: "Delnaaz",
        location: "Navi Mumbai",
      },
      {
        id: 64,
        image: fawnSalonJabalpur,
        name: "FAWN Freelance Salon",
        location: "Jabalpur",
      },
      {
        id: 67,
        image: ops12,
        name: "Salon 24 Prive",
        location: "Nadiad",
        isUpcoming: true,
      },
      {
        id: 72,
        image: amiroSalonSurat,
        name: "Amiro Salon",
        location: "Surat",
      },
      {
        id: 86,
        image: ops12,
        name: "Adarsha Salon",
        location: "Kolhapur",
        isUpcoming: true,
      },
      {
        id: 88,
        image: ops12,
        name: "Naturals",
        location: "Pune",
        isUpcoming: true,
      },
    ],
  },
  {
    title: "East",
    states: ["West Bengal", "Bihar", "Odisha", "Arunachal Pradesh", "Nagaland", "Andaman and Nicobar Islands"],
    items: [
      { id: 9, image: ops9, name: "OQ Derm", location: "Kolkata" },
      {
        id: 38,
        image: jawedHabibSalon,
        name: "Jawed Habib",
        location: "Bhubaneswar",
      },
      {
        id: 56,
        image: lushangAesthetics,
        name: "Lushang Aesthetics",
        location: "Lohit",
      },
      {
        id: 19,
        image: ops12,
        name: "Aks Salon",
        location: "Darbhanga",
        isUpcoming: true,
      },
      {
        id: 53,
        image: trimXSalon,
        name: "TrimX Studios",
        location: "Kharagpur",
      },
      {
        id: 78,
        image: prismaaKolkata,
        name: "Prismaa Salon",
        location: "Kolkata",
      },
      {
        id: 79,
        image: trendzLuxeDimapur,
        name: "Trendz Luxe Salon",
        location: "Dimapur",
      },
      {
        id: 80,
        image: ops12,
        name: "Oris Unisex Salon",
        location: "Sri Vijaya Puram",
        isUpcoming: true,
      },
    ],
  },
];

const partnerOperations: DeploymentItem[] = [
  {
    id: 50,
    image: mirrarSalon,
    name: "Raniwala Jewellery",
    location: "Gurgaon",
  },
  { id: 51, image: marcSalon, name: "MARC", location: "Kochi" },
  {
    id: 73,
    image: sigmaDisplayPune,
    name: "Sigma Display",
    location: "Pune",
  },
  {
    id: 66,
    image: makeupChemistryVijayawada,
    name: "Makeup Chemistry",
    location: "Vijayawada",
  },
];

function ShowMoreCard({
  expanded,
  onClick,
}: {
  expanded: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-2xl overflow-hidden border-2 border-dashed border-teal-950/25 shadow-lg group relative min-h-[200px] h-full w-full flex flex-col items-center justify-center gap-3 bg-teal-50/60 hover:bg-teal-950 hover:border-teal-950 transition-all duration-300 hover:scale-[1.02]"
    >
      <span className="text-teal-950 group-hover:text-white font-semibold text-sm md:text-base">
        {expanded ? "Show less" : "Show more"}
      </span>
      <ChevronDown
        size={22}
        className={`text-teal-950 group-hover:text-white transition-transform duration-300 ${expanded ? "rotate-180" : "group-hover:translate-y-0.5"}`}
      />
    </button>
  );
}

function ExpandableGrid({
  items,
  renderItem,
}: {
  items: DeploymentItem[];
  renderItem: (item: DeploymentItem) => ReactNode;
}) {
  const [expanded, setExpanded] = useState(false);
  const sortedItems = sortDeployments(items);
  // Featured cards are two columns wide, so preview fewer cards to keep "Show more" in the row.
  const extraColumns = sortedItems.filter((item) => item.featured).length;
  const previewCount = PREVIEW_COUNT - extraColumns;
  const mobilePreviewCount = MOBILE_PREVIEW_COUNT - extraColumns;
  const hasMoreDesktop = sortedItems.length > previewCount;
  const hasMoreMobile = sortedItems.length > mobilePreviewCount;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-8 gap-6">
      {sortedItems.map((item, index) => {
        const hiddenOnMobile = !expanded && index >= mobilePreviewCount;
        const hiddenOnDesktop = !expanded && index >= previewCount;
        const className = hiddenOnDesktop
          ? "hidden"
          : hiddenOnMobile
            ? "hidden md:contents"
            : "contents";
        return (
          <div key={`${item.id}-${item.name}-${item.location}`} className={className}>
            {renderItem(item)}
          </div>
        );
      })}
      {hasMoreMobile && (
        <div className={hasMoreDesktop ? "contents" : "contents md:hidden"}>
          <ShowMoreCard
            expanded={expanded}
            onClick={() => setExpanded((v) => !v)}
          />
        </div>
      )}
    </div>
  );
}

const DeploymentsSection = () => {
  return (
    <div
      className="w-full bg-white px-4 py-16 md:py-24 md:px-16 relative overflow-hidden flex flex-col items-center"
      id="deployments"
    >
      <div className="absolute top-[-120px] left-[-150px] w-[600px] h-[600px] bg-teal-50 rounded-full blur-[100px] z-[0]" />
      <div className="absolute bottom-[-120px] right-[-150px] w-[600px] h-[600px] bg-teal-50 rounded-full blur-[100px] z-[0]" />

      <div className="max-w-[1400px] w-full z-[10]">
        <Typography className="text-teal-950" variant="h1">
          Our Smart Mirror Deployments
        </Typography>

        <div className="mt-16">
          <div className="flex items-center gap-4 mb-8">
            <Typography className="text-teal-950" variant="subheading">
              Current Operations
            </Typography>
          </div>

          <div className="mb-12">
            <Typography className="text-teal-800 mb-6" variant="content">
              International — (
              {internationalCountries.map(({ name, code }, index) => (
                <Fragment key={code}>
                  {index > 0 && ", "}
                  <span className="whitespace-nowrap">
                    <Image
                      src={`/flags/${code}.svg`}
                      alt=""
                      width={20}
                      height={15}
                      className="inline-block align-[-0.1em] mr-1.5 rounded-[2px] ring-1 ring-black/10"
                    />
                    {name}
                  </span>
                </Fragment>
              ))}
              )
            </Typography>
            <ExpandableGrid
              items={internationalOperations}
              renderItem={(item) => (
                <OperationCard
                  key={item.id}
                  item={item}
                  featured={item.featured}
                />
              )}
            />
          </div>

          <div className="space-y-12">
            {domesticRegions.map((region) => (
              <div key={region.title}>
                <Typography className="text-teal-800 mb-6" variant="content">
                  {formatRegionHeading(region.title, region.states)}
                </Typography>
                <ExpandableGrid
                  items={region.items}
                  renderItem={(item) => (
                    <OperationCard
                      key={`${item.id}-${item.name}-${item.location}`}
                      item={item}
                    />
                  )}
                />
              </div>
            ))}
          </div>

          <div className="mt-12">
            <Typography className="text-teal-800 mb-6" variant="content">
              Partners
            </Typography>
            <ExpandableGrid
              items={partnerOperations}
              renderItem={(item) => (
                <OperationCard
                  key={`${item.id}-${item.name}-${item.location}`}
                  item={item}
                />
              )}
            />
          </div>
        </div>

        <div className="mt-14">
          <div className="flex items-center gap-4 mb-8">
            <Typography className="text-teal-950" variant="subheading">
              Pilot Deployments
            </Typography>
          </div>
          <ExpandableGrid
            items={pilotDeployments}
            renderItem={(item) => <OperationCard key={item.id} item={item} />}
          />
        </div>
      </div>
    </div>
  );
};

function OperationCard({
  item,
  featured = false,
}: {
  item: DeploymentItem;
  featured?: boolean;
}) {
  return (
    <div
      className={`rounded-2xl overflow-hidden border shadow-lg group relative ${featured ? "col-span-2" : ""}`}
    >
      <div className="relative w-full h-[200px]">
        <Image
          src={item.image}
          alt={item.name}
          fill
          className="object-cover h-[300px] transition-transform duration-500 group-hover:scale-105"
        />
        {item.isUpcoming && (
          <div className="absolute inset-0 flex items-center justify-center z-10">
            <span className="bg-yellow-200/90 text-yellow-800 px-2 py-0.5 rounded text-[13px] font-semibold border border-yellow-300 shadow-sm flex items-center gap-1">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-3 h-3"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={2}
              >
                <rect x="5" y="2" width="14" height="18" rx="3" />
                <path d="M9 21h6" strokeLinecap="round" />
                <path d="M12 6v6" strokeLinecap="round" />
                <circle cx="12" cy="15" r="1" fill="currentColor" />
              </svg>
              Coming Soon
            </span>
          </div>
        )}

        {!item.isUpcoming && (
          <div className="absolute inset-0 bg-[#008080]/40" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 p-4">
          <p className="text-white font-semibold text-base leading-tight">
            {item.name}
          </p>
          <p className="text-white text-sm mt-1 leading-snug">
            {item.location}
          </p>
        </div>
      </div>
    </div>
  );
}

export default DeploymentsSection;
