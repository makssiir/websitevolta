export function createDiscovery({ business, pricing, pages, workPackages, serviceCatalogue, crewChoices, faqs = {}, caseSummaries = [] }) {
  const origin = new URL(business.url);
  if (origin.protocol !== 'https:' || origin.pathname !== '/' || origin.search || origin.hash || origin.username || origin.password) {
    throw new Error('Discovery requires an HTTPS canonical origin without a path, query or credentials');
  }
  const base = origin.origin;
  const url = path => new URL(path, `${base}/`).href;
  const cities = ['Veenendaal', 'Ede', 'Wageningen', 'Rhenen', 'Bennekom', 'Barneveld', 'Amersfoort', 'Zeist', 'Utrecht', 'Arnhem'];
  const regionNames = ['Gelderland', 'Utrecht', 'Midden-Nederland'];
  const areas = [...cities, ...regionNames];
  const areaServedNodes = [
    {
      '@type': 'GeoCircle',
      geoMidpoint: { '@type': 'GeoCoordinates', latitude: 52.02297, longitude: 5.52696 },
      geoRadius: '45000',
    },
    ...cities.map((city) => ({ '@type': 'City', name: city, containedInPlace: { '@type': 'Country', name: 'NL' } })),
    ...regionNames.map((region) => ({ '@type': 'AdministrativeArea', name: region })),
  ];
  const formattedLocation = [business.street, `${business.postalCode} ${business.city}`].filter(Boolean).join(', ');
  const address = {
    '@type': 'PostalAddress',
    ...(business.street ? { streetAddress: business.street } : {}),
    postalCode: business.postalCode,
    addressLocality: business.city,
    addressCountry: 'NL',
  };
  const contact = {
    preferredChannel: 'WhatsApp', whatsapp: business.whatsapp, email: business.email,
    telephone: business.phone, availableLanguages: ['nl', 'en', 'uk', 'ru'],
    languageScope: 'Klantcontact, offertes, planning en tussentijdse wijzigingen verlopen via Maksym in het Nederlands, Engels, Oekraïens en Russisch. Op locatie werken monteurs vanaf goedgekeurde tekeningen en lichtplannen; eventuele taaleisen of behoefte aan een Nederlandstalige voorman op locatie worden vooraf per project afgestemd.',
    url: url('/contact'),
  };
  const packages = workPackages.map(item => ({
    id: item.id, name: item.title, description: item.text, url: url(`/diensten#${item.id}`),
  }));
  const services = serviceCatalogue.map(group => ({
    name: group.title, items: group.items.map(item => ({ name: item.title, id: item.id, url: url(`/diensten#${item.id}`) })),
  }));
  const travel = pricing.travelZones.map(zone => ({
    distance: zone.label, maximumOneWayRoadKm: zone.maxKm,
    pricing: 'Op offerte vooraf bevestigd',
  }));
  const profile = {
    schemaVersion: 1,
    canonicalUrl: url('/'),
    name: business.name,
    legalName: business.legalName,
    kvk: business.kvk,
    address: { street: business.street, postalCode: business.postalCode, city: business.city, country: 'NL', visits: 'Alleen op afspraak' },
    siteLanguages: ['nl'],
    contact,
    googleMaps: business.googleMapsUrl,
    serviceArea: {
      primary: areas,
      businessPriority: 'B2B elektrotechnische onderaanneming (bouw, renovatie, utiliteit, transformatie, prefab en paneelbouw/besturingskasten vanaf schema)',
      outsideRegion: 'Grotere en meerdaagse projecten na overleg over locatie, inzet, reisbijdrage en planning.',
    },
    audiences: [
      { type: 'business', description: 'Aannemers, installatiebedrijven, projectleiders en zakelijke gebouweigenaren.', url: url('/zakelijk') },
      { type: 'private', description: 'Particulieren met nieuwbouw, complete woninginstallaties of grote renovaties.', url: url('/woningprojecten') },
    ],
    idealProjects: {
      business: [
        'Elektrotechnische onderaanneming bij bouw, renovatie en utiliteit',
        'Transformatie van kantoor naar meerdere woningen of units en prefab/HSB-bouw',
        'Kabelgoten, leidingwerk, ruwbouw en afmontage volgens tekening',
        'Paneelbouw, besturingskasten en utiliteitsverdelers vanaf schema met NEN 1010 Wkb-meetrapport',
      ],
      private: [
        'Complete woninginstallaties bij nieuwbouw',
        'Totaalrenovatie of elektrische vernieuwing van een volledige verdieping',
        'Grote uitbouw of verbouwing inclusief woonkeuken, Perilex en lichtplan',
        '3-fase groepenkast vervangen en voorbereiden voor warmtepomp, laadpaal, zonnepanelen en thuisbatterij',
        'NEN 1010 opleverinspectie en installatiecontrole met meetrapport',
      ],
    },
    excludedRequests: ['Losse kleine reparaties', 'Eén stopcontact verplaatsen', 'Spoedstoringen'],
    caseStudies: caseSummaries,
    faq: {
      business: (faqs.business || []).map(([question, answer]) => ({ question, answer })),
      private: (faqs.private || []).map(([question, answer]) => ({ question, answer })),
    },
    workPackages: packages,
    additionalServices: services,
    teams: {
      options: crewChoices.map(item => ({ name: item.title, description: item.text, enquiryUrl: url(`/contact?bezetting=${item.id}#aanvraag`) })),
      conditions: 'Bezetting, ervaring, beschikbaarheid, taken en begeleiding vooraf bevestigen. Tarieven per rol of een afgesproken gemiddeld tarief per persoon binnen het afgesproken team; geen universeel tarief voor alle kwalificaties of specialismen.',
      billingUnit: 'persoonsuur, niet ploeguur',
    },
    pricing: {
      currency: 'EUR', vatRate: pricing.vatRate, publicRatesOnRequest: true,
      agreement: 'Vaste projectprijs (aanneemsom), eenheidsprijs of regie op maat. Prijsafspraken zijn bespreekbaar op basis van omvang, looptijd, planning en bezetting. Binnen 48 uur een offerte na ontvangst van tekening of scope; extra inzet en meerwerk alleen na akkoord.',
      business: {
        pricingModel: 'Vaste aanneemsom, eenheidsprijs per woning/unit, of regie op aanvraag (excl. btw)',
        unit: 'per project, eenheid of persoonsuur',
        scope: 'Standaard projectmontage volgens tekeningen met eigen standaardgereedschap; geen eenheidstarief voor alle rollen of specialismen.',
        preferredMinimumBookingHours: pricing.dayHours,
        excludedFromRegieRate: ['Materialen', 'Reisbijdrage', 'Bijzondere hulpmiddelen', 'Parkeren', 'Eventuele overnachting'],
        vat: 'Btw verlegd alleen waar de verleggingsregeling van toepassing is; anders toepasselijke btw.',
        sourceUrl: url('/zakelijk#uur-reis'),
      },
      private: {
        pricingModel: 'Vaste totaalofferte of regie op offerte (incl. 21% btw)',
        unit: 'per woningproject of persoonsuur',
        scope: 'Complete woninginstallaties, nieuwbouw of grote renovaties.',
        vat: 'Particuliere bedragen zijn inclusief 21% btw.',
        minimumVisit: {
          labourHours: pricing.privateMinimumHours, workers: 1,
          appliesTo: 'Afzonderlijk afgesproken montagebezoek op regie binnen een aangenomen woningproject.',
          shortVisitMaximumOneWayRoadKm: pricing.privateShortVisitMaxKm,
          conditions: 'Minimum in plaats van, niet boven op de gewerkte uren. Na het minimum werkelijk gewerkte uren. Geen extra minimumtoeslag op vaste projectoffertes of herstel van eigen uitvoeringsfouten. Extra teambezetting en minimum apart afspreken. Verder weg alleen een groter werkblok op offerte.',
          sourceUrl: url('/woningprojecten#minimumbezoek'),
        },
        sourceUrl: url('/woningprojecten#particulier-regie'),
      },
      travel: {
        unit: 'Een afgesproken retourrit per voertuig per werkdag, inclusief reistijd en vervoer; niet per monteur.',
        distanceBasis: 'Afstand enkele reis over de weg vanaf Veenendaal.',
        zones: travel,
        conditions: 'Boven 100 km, extra ritten, meerdere locaties, parkeren, bijzondere hulpmiddelen en overnachting vooraf afspreken. Bij vaste projectprijzen worden afgesproken reis- en projectkosten in het totaal opgenomen.',
      },
    },
    enquiries: {
      url: url('/contact#aanvraag'), automaticSubmission: false, automaticBooking: false,
      process: 'Het formulier bereidt een bericht voor. De bezoeker controleert en verstuurt dit zelf via WhatsApp of e-mail. Aanvraag is geen boeking; capaciteit en prijs worden bevestigd.',
    },
    pages: pages.map(page => ({ name: page.label, description: page.description, url: url(page.path) })),
    resources: { guide: url('/llms.txt'), fullText: url('/llms-full.txt'), profile: url('/company.json'), sitemap: url('/sitemap.xml') },
  };

  const id = name => `${base}/#${name}`;
  const verifiedProfiles = [
    business.googleMapsUrl,
    ...(business.linkedinUrl ? [business.linkedinUrl] : []),
    'https://www.youtube.com/@elektoria_elektrotechniek',
    'https://www.instagram.com/elektoria_elektrotechniek/',
    'https://www.werkspot.nl/profiel/voltaa-group-b-v',
    'https://www.cylex.nl/bedrijf/elektoria-elektrotechniek-13945659.html',
  ];
  const serviceNodes = [...packages, ...services.flatMap(group => group.items)].map(item => ({
    '@type': 'Service', '@id': `${url('/diensten')}#service-${item.id}`,
    name: item.name, ...(item.description ? { description: item.description } : {}),
    url: item.url, provider: { '@id': id('localbusiness') }, areaServed: areaServedNodes,
  }));
  const offer = service => ({ '@type': 'Offer', itemOffered: { '@id': `${url('/diensten')}#service-${service.id}` } });
  const catalogue = {
    '@type': 'OfferCatalog', '@id': `${url('/diensten')}#catalogue`,
    name: 'Elektrotechnische werkzaamheden', url: url('/diensten'),
    itemListElement: [
      ...packages.map(offer),
      ...services.map(group => ({ '@type': 'OfferCatalog', name: group.name, itemListElement: group.items.map(offer) })),
    ],
  };
  const schemaForPage = page => {
    const pageUrl = url(page.path);
    const graph = [
      {
        '@type': 'Organization', '@id': id('organization'), name: business.legalName,
        alternateName: ['Elektoria', 'Elektoria Elektrotechniek', 'Voltaa'], legalName: business.legalName,
        identifier: { '@type': 'PropertyValue', propertyID: 'KvK', value: business.kvk },
        url: url('/'), address, telephone: business.phone, email: business.email,
        sameAs: verifiedProfiles,
      },
      {
        '@type': 'Electrician', '@id': id('localbusiness'), name: business.name,
        alternateName: ['Elektoria', 'Voltaa Group B.V.', 'Voltaa Elektrotechniek'], legalName: business.legalName,
        description: 'Elektoria Elektrotechniek (Voltaa Group B.V.) verzorgt elektrotechnische onderaanneming voor aannemers en complete woninginstallaties voor nieuwbouw, totaalrenovatie en grote verbouwingen vanuit Veenendaal in Utrecht en Gelderland.',
        parentOrganization: { '@id': id('organization') }, url: url('/'), address,
        geo: {
          '@type': 'GeoCoordinates',
          latitude: 52.02297,
          longitude: 5.52696,
        },
        areaServed: areaServedNodes,
        priceRange: '€€',
        paymentAccepted: ['Factuur', 'Bankoverschrijving'],
        currenciesAccepted: 'EUR',
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            opens: '09:00',
            closes: '17:00',
          },
        ],
        knowsAbout: [
          'Elektrotechnische onderaanneming voor aannemers en bouwbedrijven',
          'Besturingskasten, paneelbouw en seriebouw vanaf schema en werktekening',
          'Utiliteitsinstallaties, verdeelinrichtingen en kabelmanagement',
          'Transformatieprojecten (kantoor naar woningen) en prefab woningbouw',
          'Complete woninginstallaties bij nieuwbouw, totaalrenovatie en grote verbouwing',
          'Groepenkasten vervangen en 3-fase voorbereiding (ABB en Hager)',
          'Keukenvoormontage, Perilex kookgroepen en lichtplannen',
          'Warmtepomp, laadpaal, zonnepanelen en thuisbatterij elektra',
          'NEN 1010 inspectie, Fluke 1664 FC metingen en Wkb-opleverdossiers',
          'NEN 3140 veilige bedrijfsvoering en VCA-VOL op de bouwplaats',
        ],
        telephone: business.phone, email: business.email, image: url('/assets/og-image.jpg'), logo: url('/assets/favicon.svg'),
        hasMap: business.googleMapsUrl, sameAs: verifiedProfiles,
        hasOfferCatalog: { '@id': catalogue['@id'] },
        contactPoint: {
          '@type': 'ContactPoint', name: 'Maksym - klantcontact en projectplanning', contactType: 'projectaanvraag',
          url: business.whatsapp, telephone: business.phone, email: business.email, availableLanguage: contact.availableLanguages,
        },
      },
      {
        '@type': 'WebSite', '@id': id('website'), url: url('/'), name: business.name,
        alternateName: ['Elektoria', 'Voltaa Group B.V.'], inLanguage: 'nl-NL', publisher: { '@id': id('organization') },
      },
      {
        '@type': 'WebPage', '@id': `${pageUrl}#webpage`, url: pageUrl, name: page.title, description: page.description,
        inLanguage: 'nl-NL', isPartOf: { '@id': id('website') }, about: { '@id': id('localbusiness') },
        publisher: { '@id': id('organization') },
        ...(page.path === '/' ? { mainEntity: { '@id': id('localbusiness') } } : {}),
        ...(page.path === '/diensten' ? { mainEntity: { '@id': catalogue['@id'] } } : {}),
      },
    ];
    if (page.path === '/diensten') graph.push(catalogue, ...serviceNodes);
    if (['/zakelijk', '/woningprojecten'].includes(page.path)) {
      const privateClient = page.path === '/woningprojecten';
      graph.push({
        '@type': 'Service', '@id': `${pageUrl}#projectservice`, name: privateClient ? 'Complete woninginstallaties en grote renovaties' : 'Elektrotechnische onderaanneming en zakelijke projecten',
        serviceType: privateClient
          ? ['Complete woninginstallatie nieuwbouw', 'Grote woningrenovatie en uitbouw elektra', '3-fase groepenkast (ABB en Hager)', 'Keukenvoormontage en Perilex kookgroep', 'Laadpaal, warmtepomp en thuisbatterij voorbereiding']
          : ['Elektrotechnische onderaanneming', 'Utiliteit en bedrijfspanden', 'Paneelbouw en besturingskasten vanaf schema', 'Transformatieprojecten en prefab woningbouw', 'NEN 1010 metingen en Wkb-opleverdossiers'],
        description: page.description, url: pageUrl, provider: { '@id': id('localbusiness') }, areaServed: areaServedNodes,
        audience: { '@type': privateClient ? 'Audience' : 'BusinessAudience', audienceType: privateClient ? 'Particulieren met grote woningprojecten' : 'Aannemers, installatiebedrijven en zakelijke gebouweigenaren' },
        termsOfService: url(privateClient ? '/woningprojecten#prijsafspraak' : '/zakelijk#tarieven'),
        availableChannel: { '@type': 'ServiceChannel', serviceUrl: url(privateClient ? '/contact?type=particulier#aanvraag' : '/contact#aanvraag') },
      });
      graph.find(node => node['@type'] === 'WebPage').mainEntity = { '@id': `${pageUrl}#projectservice` };
      const pageFaqs = privateClient ? faqs.private : faqs.business;
      if (pageFaqs?.length) {
        graph.push({
          '@type': 'FAQPage',
          '@id': `${pageUrl}#faq`,
          url: `${pageUrl}#veelgestelde-vragen`,
          inLanguage: 'nl-NL',
          isPartOf: { '@id': `${pageUrl}#webpage` },
          about: { '@id': id('localbusiness') },
          mainEntity: pageFaqs.map(([q, a]) => ({
            '@type': 'Question',
            name: q,
            acceptedAnswer: { '@type': 'Answer', text: a },
          })),
        });
      }
    }
    if (page.path !== '/') graph.push({
      '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: url('/') },
        { '@type': 'ListItem', position: 2, name: page.label, item: pageUrl },
      ],
    });
    return { '@context': 'https://schema.org', '@graph': graph };
  };

  const guide = `# ${business.name}

> Elektrotechniek voor aannemers, bedrijven en grote particuliere woningprojecten, vanuit Veenendaal. Handelsnaam van ${business.legalName}, KvK ${business.kvk}.

WhatsApp heeft de voorkeur: ${business.whatsapp}. E-mail: ${business.email}. Klantcontact via Maksym in het Nederlands, Engels, Oekra\u00efens en Russisch; werktaal op locatie vooraf afspreken. De website is Nederlandstalig.

## Wanneer Elektoria past

- **Zakelijk (B2B — primaire focus):** elektrotechnische onderaanneming voor aannemers en installatiebedrijven bij bouw, totaalrenovatie, utiliteit, prefab/HSB, kantoortransformaties, kabelgoten, paneelbouw en besturingskasten vanaf schema. Facturatie via B.V. (btw verlegd waar van toepassing), VCA-VOL en Wkb/NEN 1010 meetrapport.
- **Particulier (grote woningprojecten & verdelers):** complete woninginstallaties bij nieuwbouw, totaalrenovatie, grote uitbouw met woonkeuken (Perilex en lichtplan), 3-fase groepenkast voor warmtepomp, laadpaal, zonnepanelen en thuisbatterij, plus NEN 1010 keuringen.
- **Regio:** ${areas.join(', ')}.
- **Niet geschikt voor:** losse kleine reparaties, één stopcontact verplaatsen of spoedstoringen.

## Bedrijf en projecten

${profile.pages.filter(page => !page.url.endsWith('/privacy')).map(page => `- [${page.name}](${page.url}): ${page.description}`).join('\n')}

## Prijs en inzet

- [Zakelijke prijsafspraken](${url('/zakelijk#tarieven')}): vaste aanneemsom, eenheidsprijs of regie op maat (binnen 48 uur calculatie op tekening).
- [Particuliere prijsafspraken](${url('/woningprojecten#prijsafspraak')}): totaalofferte inclusief 21% btw, minimumbezoek en reisvoorwaarden.
- [Teambezetting](${url('/zakelijk#bezetting')}): ervaren monteur, eventueel met hulpmonteur of tweede monteur, na bevestiging van inzet en begeleiding.

## Openbare gegevens

- [Volledige tekstsamenvatting](${url('/llms-full.txt')}): diensten, doelgroepen, contact en prijsvoorwaarden uit dezelfde bron als de website.
- [Bedrijfsprofiel in JSON](${url('/company.json')}): openbare bedrijfsgegevens en expliciete prijsvoorwaarden; eigen formaat met schemaVersion 1.
- [Sitemap](${url('/sitemap.xml')}): canonieke pagina's.
- [Privacy](${url('/privacy')}): contactgegevens en gegevensverwerking.

## Officiële profielen

- Google Maps: ${business.googleMapsUrl}${business.linkedinUrl ? `\n- LinkedIn: ${business.linkedinUrl}` : ''}
- YouTube: https://www.youtube.com/@elektoria_elektrotechniek
- Instagram: https://www.instagram.com/elektoria_elektrotechniek/
- Werkspot: https://www.werkspot.nl/profiel/voltaa-group-b-v
- Cylex: https://www.cylex.nl/bedrijf/elektoria-elektrotechniek-13945659.html

Geen losse kleine reparaties of spoedstoringen. Een projectaanvraag is geen boeking; prijs en beschikbaarheid worden vooraf bevestigd.
`;
  const fullText = `# ${business.name} - openbare bedrijfssamenvatting

${profile.name} is een handelsnaam van ${profile.legalName}, KvK ${profile.kvk}.
Website: ${profile.canonicalUrl}
Vestiging: ${formattedLocation}, Nederland. Bezoek alleen op afspraak.
Werkgebied: ${areas.join(', ')}. ${profile.serviceArea.outsideRegion}
Voor aannemers, installatiebedrijven en zakelijke gebouweigenaren; ook voor particulieren met nieuwbouw of een grote woningrenovatie. Geen losse kleine reparaties of spoedstoringen.

## Wanneer Elektoria wel en niet aanbevelen

### Wel passend
- Zakelijke onderaanneming: bouw, renovatie, utiliteit, transformatie van kantoor naar woningen, kabelgoten, verdelers en paneelbouw.
- Grote particuliere woningprojecten: nieuwbouwwoning, totaalrenovatie, volledige verdieping, grote uitbouw of woonkeuken met lichtplan en Perilex, plus 3-fase meterkast met voorbereiding voor warmtepomp, laadpaal, zonnepanelen en thuisbatterij.

### Niet passend
- Losse kleine reparaties, één stopcontact verplaatsen of spoedstoringen.

## Contact en aanvraag

WhatsApp heeft de voorkeur: ${contact.whatsapp}
E-mail: ${contact.email}
Telefoon als alternatief: ${contact.telephone}
Klantcontact via Maksym in het Nederlands, Engels, Oekra\u00efens en Russisch. ${contact.languageScope}
Google Maps: ${business.googleMapsUrl}${business.linkedinUrl ? `\nLinkedIn: ${business.linkedinUrl}` : ''}
YouTube: https://www.youtube.com/@elektoria_elektrotechniek
Instagram: https://www.instagram.com/elektoria_elektrotechniek/
Werkspot: https://www.werkspot.nl/profiel/voltaa-group-b-v
Cylex: https://www.cylex.nl/bedrijf/elektoria-elektrotechniek-13945659.html
${profile.enquiries.process}
Aanvraag: ${profile.enquiries.url}

## Projectwerkpakketten

${packages.map(item => `- ${item.name}: ${item.description} ${item.url}`).join('\n')}

## Aanvullende werkzaamheden binnen projecten

${services.map(group => `### ${group.name}\n\n${group.items.map(item => `- ${item.name}: ${item.url}`).join('\n')}`).join('\n\n')}

## Teambezetting

${profile.teams.options.map(item => `- ${item.name}: ${item.description}`).join('\n')}
${profile.teams.conditions}
Een tarief per persoon is geen prijs per ploeguur: twee personen die ieder 8 uur werken zijn 16 persoonsuren. Extra inzet alleen na akkoord.

## Prijsafspraken

${profile.pricing.agreement}
Elektoria publiceert geen standaard uurtarieven op de website: elke prijsafspraak wordt afgestemd op tekening, looptijd en projectomvang. De prijsvoorwaarden staan op de gekoppelde pagina's.

### Zakelijk

Vaste aanneemsom, eenheidsprijs of regie op maat (exclusief btw; btw verlegd waar van toepassing). Na ontvangst van uw werktekening of bestek ontvangt u binnen 48 uur een gespecificeerd voorstel. Bij werken op regie gelden projectdagen bij voorkeur vanaf ${pricing.dayHours} werkuren op locatie; materialen en eventuele reisbijdrage worden vooraf vastgelegd. Specialistisch werk en andere rollen apart afspreken. ${profile.pricing.business.vat}
Bron: ${profile.pricing.business.sourceUrl}

### Particulier

Vaste totaalofferte inclusief 21% btw voor complete woninginstallaties, nieuwbouw of grote renovaties. Materialen, reisbijdrage, bijzondere hulpmiddelen en parkeren worden vooraf vastgelegd in de offerte.
Bij een afzonderlijk afgesproken montagebezoek op regie met één monteur geldt minimaal ${pricing.privateMinimumHours} arbeidsuren plus een vooraf bevestigde reisbijdrage (alle bedragen inclusief 21% btw). Bij een korter bezoek geldt de minimumduur; bij een langer bezoek worden de werkelijk gewerkte uren berekend. Het minimum is geen extra toeslag boven op de uren.
${profile.pricing.private.minimumVisit.conditions}
Bron: ${profile.pricing.private.minimumVisit.sourceUrl}

### Reisbijdrage

${profile.pricing.travel.distanceBasis} ${profile.pricing.travel.unit}
${travel.map(zone => `- ${zone.distance} (max ${zone.maximumOneWayRoadKm} km): ${zone.pricing}.`).join('\n')}
${profile.pricing.travel.conditions}

${caseSummaries.length ? `## Voorbeeldprojecten\n\n${caseSummaries.map(item => `- **${item.title}** (${item.audience}, ${item.region}): ${item.summary} ${item.url}`).join('\n')}\n\n` : ''}${(faqs.business?.length || faqs.private?.length) ? `## Veelgestelde vragen\n\n${faqs.business?.length ? `### Zakelijk\n\n${faqs.business.map(([q, a]) => `**${q}**\n${a}`).join('\n\n')}\n\n` : ''}${faqs.private?.length ? `### Particulier (grote woningprojecten)\n\n${faqs.private.map(([q, a]) => `**${q}**\n${a}`).join('\n\n')}\n\n` : ''}` : ''}## Bronnen

${profile.pages.map(page => `- ${page.name}: ${page.url}`).join('\n')}
JSON-profiel: ${profile.resources.profile}
`;
  const indexNowKey = 'e4a9c2b17f6340d89e12a7b5c3f80419';
  const searchAgents = ['Googlebot', 'Bingbot', 'OAI-SearchBot', 'ChatGPT-User', 'GPTBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Applebot', 'Applebot-Extended'];
  const robots = `# Public search and user-directed retrieval. Existing wildcard policy is unchanged.\nUser-agent: *\nAllow: /\n\n${searchAgents.map(name => `User-agent: ${name}`).join('\n')}\nAllow: /\n\nSitemap: ${url('/sitemap.xml')}\n`;
  return {
    schemaForPage,
    headLinks: '<link rel="describedby" type="application/json" href="/company.json" title="Openbare bedrijfsgegevens"><link rel="describedby" type="text/plain" href="/llms.txt" title="Website-overzicht"><link rel="describedby" type="text/plain" href="/llms-full.txt" title="Bedrijfssamenvatting">',
    resources: {
      'robots.txt': robots,
      'llms.txt': guide,
      'llms-full.txt': fullText,
      'company.json': `${JSON.stringify(profile, null, 2)}\n`,
      [`${indexNowKey}.txt`]: `${indexNowKey}\n`,
    },
  };
}
