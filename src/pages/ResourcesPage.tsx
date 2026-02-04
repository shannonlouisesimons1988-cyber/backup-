import { useState } from 'react';
import { ChevronDown, Music, AlertCircle, ExternalLink } from 'lucide-react';
import { BackButton } from '../components/BackButton';

interface ResourcesPageProps {
  onNavigate: (page: string) => void;
}

interface Resource {
  title: string;
  source: string;
  link: string;
}

interface ResourceCategory {
  title: string;
  description: string;
  resources: Resource[];
}

const RESOURCE_CATEGORIES: ResourceCategory[] = [
  {
    title: '🎵 Integration Music: The Shamanic Journey (39 Minutes)',
    description: 'These selections are designed for "active integration" or deep journeying. They follow a therapeutic arc: a gentle opening, a sustained middle for exploration, and a grounding "callback."',
    resources: [
      {
        title: 'East Forest: Music For Mushrooms: A Soundtrack For The Psychedelic Practitioner',
        source: 'East Forest / Science-informed Ambient',
        link: 'https://www.youtube.com/results?search_query=East+Forest+Music+For+Mushrooms'
      },
      {
        title: 'Jon Hopkins: Music For Psychedelic Therapy (Sit Around The Fire Section)',
        source: 'Jon Hopkins / Therapeutic Soundscape',
        link: 'https://www.youtube.com/results?search_query=Jon+Hopkins+Music+For+Psychedelic+Therapy'
      },
      {
        title: 'Shamanic Drumming for Theta States (Approx. 39m)',
        source: 'Arven Marien / Brainwave Entrainment',
        link: 'https://www.youtube.com/results?search_query=Shamanic+Drumming+Theta+States+39+minutes'
      },
      {
        title: 'Sacred Shamanic Flute for Trauma Integration',
        source: 'Native American Flute Archives / Somatic Release',
        link: 'https://www.youtube.com/results?search_query=Sacred+Shamanic+Flute+Trauma+Integration'
      },
      {
        title: 'Liquid Mind: Serenity (Therapeutic Sound)',
        source: 'Chuck Wild / Healthcare-applied Music Therapy',
        link: 'https://www.youtube.com/results?search_query=Liquid+Mind+Serenity'
      },
      {
        title: 'Marconi Union: Weightless (Extended Therapy Version)',
        source: 'Lyz Cooper (British Academy of Sound Therapy)',
        link: 'https://www.youtube.com/results?search_query=Marconi+Union+Weightless+Extended'
      },
      {
        title: 'Deep Earth Shamanic Resonance (Ancestral Anchors)',
        source: 'Solitudes / Nature-Integrated Therapy',
        link: 'https://www.youtube.com/results?search_query=Deep+Earth+Shamanic+Resonance'
      },
      {
        title: 'Binaural Integration for Post-Psychedelic Care',
        source: 'Sarah Myers / Psychedelic Integration Specialist',
        link: 'https://www.youtube.com/results?search_query=Binaural+Integration+Post+Psychedelic+Care'
      },
      {
        title: 'Tibetan Singing Bowls: Nervous System Reset',
        source: 'Sound Healing Academy',
        link: 'https://www.youtube.com/results?search_query=Tibetan+Singing+Bowls+Nervous+System+Reset'
      },
      {
        title: 'Suns of Arqa: Sacred Soundscapes for Integration',
        source: 'World Music Archives / Ethnopsychology-informed',
        link: 'https://www.youtube.com/results?search_query=Suns+of+Arqa+Sacred+Soundscapes'
      }
    ]
  },
  {
    title: '🧘 Trauma-Informed Meditation (10–30 Minutes)',
    description: 'Focus: Establishing "Inner Safety." These avoid "blank mind" prompts that can trigger dissociation.',
    resources: [
      {
        title: 'Tara Brach: Meditation on Self-Nurturing',
        source: 'Tara Brach / Clinical Psychologist',
        link: 'https://www.youtube.com/results?search_query=Tara+Brach+Meditation+Self+Nurturing'
      },
      {
        title: '10 Minute Guided Meditation for Trauma Healing',
        source: 'Alex Howard Therapy / Evidence-Based',
        link: 'https://www.youtube.com/results?search_query=10+Minute+Guided+Meditation+Trauma+Healing'
      },
      {
        title: 'Self-Compassion for the Wounded Self (20m)',
        source: 'Dr. Kristin Neff / Research-Based',
        link: 'https://www.youtube.com/results?search_query=Kristin+Neff+Self+Compassion+Meditation'
      },
      {
        title: 'Safe Space Visualization for PTSD',
        source: 'VA National Center for PTSD',
        link: 'https://www.youtube.com/results?search_query=Safe+Space+Visualization+PTSD'
      },
      {
        title: 'Grounding Meditation: Connecting to Space (15m)',
        source: 'Laura Baumann / Trauma-Sensitive Yoga',
        link: 'https://www.youtube.com/results?search_query=Grounding+Meditation+Connecting+Space'
      },
      {
        title: 'Internal Family Systems (IFS) "Self" Meditation',
        source: 'Dr. Richard Schwartz / Founder of IFS',
        link: 'https://www.youtube.com/results?search_query=IFS+Self+Meditation+Richard+Schwartz'
      },
      {
        title: 'Body Scan for Survivors (Neutral Anchors)',
        source: 'Mindfulness-Based Stress Reduction (MBSR)',
        link: 'https://www.youtube.com/results?search_query=MBSR+Body+Scan+Meditation'
      },
      {
        title: 'Ancestral Healing Meditation (Shamanic Context)',
        source: 'Indigenous Roots Healing',
        link: 'https://www.youtube.com/results?search_query=Ancestral+Healing+Meditation+Shamanic'
      },
      {
        title: 'Thomas Hübl: Relational Presence Meditation',
        source: 'Point of Relation / Collective Trauma Expert',
        link: 'https://www.youtube.com/results?search_query=Thomas+Hubl+Relational+Presence+Meditation'
      },
      {
        title: 'Healing the Inner Child: A Trauma-Informed Approach',
        source: 'Dan Roberts Therapy / Psychotherapist',
        link: 'https://www.youtube.com/results?search_query=Healing+Inner+Child+Trauma+Informed+Meditation'
      }
    ]
  },
  {
    title: '🍃 Mindful Presence & Grounding (10–30 Minutes)',
    description: 'Focus: Sensory awareness and "Window of Tolerance" regulation.',
    resources: [
      {
        title: '5-4-3-2-1 Sensory Grounding Technique',
        source: 'Insight Timer / Clinical Grounding',
        link: 'https://www.youtube.com/results?search_query=5+4+3+2+1+Sensory+Grounding+Technique'
      },
      {
        title: 'Mindfulness of Sound: Anchoring in the Room',
        source: 'University of California (UCLA) Mindfulness Center',
        link: 'https://www.youtube.com/results?search_query=UCLA+Mindfulness+Sound+Meditation'
      },
      {
        title: 'Gentle Mindful Movement (Somatic Mindfulness)',
        source: 'Yoga with Adriene / Trauma-Friendly',
        link: 'https://www.youtube.com/results?search_query=Yoga+With+Adriene+Gentle+Mindful+Movement'
      },
      {
        title: 'Observing Thoughts as Clouds (Non-Judgmental)',
        source: 'Headspace (Trauma-Informed Series)',
        link: 'https://www.youtube.com/results?search_query=Headspace+Observing+Thoughts+Clouds+Meditation'
      },
      {
        title: 'The RAIN Practice for Difficult Emotions',
        source: 'Tara Brach / Clinical Psychology',
        link: 'https://www.youtube.com/results?search_query=Tara+Brach+RAIN+Practice'
      },
      {
        title: 'Mindful Walking for Dissociation (15m)',
        source: 'Plum Village / Thich Nhat Hanh Tradition',
        link: 'https://www.youtube.com/results?search_query=Plum+Village+Mindful+Walking+Meditation'
      },
      {
        title: 'Somatic Tracking: Mindfulness for Pain & Trauma',
        source: 'Curable / Evidence-Based Chronic Pain Therapy',
        link: 'https://www.youtube.com/results?search_query=Somatic+Tracking+Mindfulness+Pain+Trauma'
      },
      {
        title: 'Loving-Kindness (Metta) for the Critical Voice',
        source: 'Sharon Salzberg / Mindfulness Pioneer',
        link: 'https://www.youtube.com/results?search_query=Sharon+Salzberg+Loving+Kindness+Meditation'
      },
      {
        title: 'Environment Scanning for Safety (Mind Atlas)',
        source: 'Somatic Experiencing International',
        link: 'https://www.youtube.com/results?search_query=Somatic+Experiencing+Environment+Scanning+Safety'
      },
      {
        title: 'Mindful Eating/Sensory Awareness Practice',
        source: 'Greater Good Science Center (UC Berkeley)',
        link: 'https://www.youtube.com/results?search_query=Mindful+Eating+Sensory+Awareness'
      }
    ]
  },
  {
    title: '🌬️ Breathwork for Nervous System Regulation (10–30 Minutes)',
    description: 'Focus: Moving from Sympathetic (Fight/Flight) to Parasympathetic (Rest/Digest).',
    resources: [
      {
        title: 'Box Breathing for Crisis Regulation (10m)',
        source: 'Navy SEAL / Performance Science',
        link: 'https://www.youtube.com/results?search_query=Box+Breathing+Navy+SEAL+Technique'
      },
      {
        title: 'Coherent Breathing (5-count In, 5-count Out)',
        source: 'Breath-Body-Mind Foundation',
        link: 'https://www.youtube.com/results?search_query=Coherent+Breathing+5+Count'
      },
      {
        title: 'Alternate Nostril Breathing (Nadi Shodhana)',
        source: 'Yoga Medicine / Trauma-Informed Yoga',
        link: 'https://www.youtube.com/results?search_query=Alternate+Nostril+Breathing+Nadi+Shodhana'
      },
      {
        title: 'The Physiological Sigh: Instant De-stress',
        source: 'Dr. Andrew Huberman / Stanford Neurobiology',
        link: 'https://www.youtube.com/results?search_query=Andrew+Huberman+Physiological+Sigh'
      },
      {
        title: '4-7-8 Breathing for Sleep and Anxiety',
        source: 'Dr. Andrew Weil / Integrative Medicine',
        link: 'https://www.youtube.com/results?search_query=Andrew+Weil+4+7+8+Breathing'
      },
      {
        title: 'Vagus Nerve Stimulation Breathwork',
        source: 'Sukie Baxter / Polyvagal Specialist',
        link: 'https://www.youtube.com/results?search_query=Vagus+Nerve+Stimulation+Breathwork'
      },
      {
        title: 'Humming Bee Breath (Bhramari) for Soothing',
        source: 'Sound Therapy International',
        link: 'https://www.youtube.com/results?search_query=Humming+Bee+Breath+Bhramari'
      },
      {
        title: 'Resonant Breathing for Heart Rate Variability',
        source: 'HRV Excellence / Biofeedback Science',
        link: 'https://www.youtube.com/results?search_query=Resonant+Breathing+Heart+Rate+Variability'
      },
      {
        title: 'Gentle Belly Breathing (Diaphragmatic)',
        source: 'Mayo Clinic / Evidence-Based Health',
        link: 'https://www.youtube.com/results?search_query=Mayo+Clinic+Diaphragmatic+Breathing'
      },
      {
        title: 'Breathwork for Releasing Somatic Tension',
        source: 'The Breathwork Movement / Trauma-Informed',
        link: 'https://www.youtube.com/results?search_query=Breathwork+Releasing+Somatic+Tension'
      }
    ]
  }
];

export function ResourcesPage({ onNavigate }: ResourcesPageProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleSection = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-stone-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <BackButton onNavigate={onNavigate} />

        <div className="mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-teal-100 rounded-full mb-6">
            <Music className="text-teal-700" size={32} />
          </div>
          <h1 className="text-4xl font-bold text-slate-800 mb-4">
            Resources
          </h1>
          <p className="text-lg text-slate-600 leading-relaxed">
            Curated resources to support your integration journey, nervous system regulation, and reflective practice. Click the search button next to each resource to find it online.
          </p>
        </div>

        <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-lg mb-8">
          <div className="flex items-start">
            <AlertCircle className="text-amber-600 mr-3 flex-shrink-0 mt-0.5" size={20} />
            <p className="text-sm text-amber-900">
              <strong>Note:</strong> These are curated recommendations from evidence-based practitioners and researchers. MindAtlas Integration does not own or claim rights to any external content. All materials remain the property of their respective creators. Click the search links to find these resources online.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {RESOURCE_CATEGORIES.map((category, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-200 hover:shadow-md"
            >
              <button
                onClick={() => toggleSection(index)}
                className="w-full px-6 py-5 flex items-center justify-between text-left focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-inset rounded-2xl"
                aria-expanded={openIndex === index}
              >
                <div className="flex-1 pr-4">
                  <h2 className="text-lg font-semibold text-slate-800 mb-1">
                    {category.title}
                  </h2>
                  <p className="text-sm text-slate-600">
                    {category.description}
                  </p>
                </div>
                <ChevronDown
                  className={`flex-shrink-0 text-teal-600 transition-transform duration-200 ${
                    openIndex === index ? 'rotate-180' : ''
                  }`}
                  size={24}
                />
              </button>

              <div
                className={`overflow-hidden transition-all duration-300 ${
                  openIndex === index ? 'max-h-[1200px]' : 'max-h-0'
                }`}
              >
                <div className="px-6 pb-6 pt-2">
                  <div className="space-y-3">
                    {category.resources.map((resource, resourceIndex) => (
                      <div
                        key={resourceIndex}
                        className="p-4 bg-slate-50 border border-slate-200 rounded-lg hover:border-teal-300 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-slate-800 mb-1">
                              {resource.title}
                            </div>
                            <div className="text-sm text-slate-600">
                              Source: {resource.source}
                            </div>
                          </div>
                          <a
                            href={resource.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 bg-teal-600 text-white text-sm font-medium rounded-lg hover:bg-teal-700 transition-colors"
                            aria-label={`Search for ${resource.title}`}
                          >
                            <span>Search</span>
                            <ExternalLink size={14} />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 bg-stone-50 border border-stone-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-slate-800 mb-2">
            How to Use These Resources
          </h3>
          <p className="text-slate-700 leading-relaxed mb-4">
            These resources are carefully curated recommendations from evidence-based practitioners, researchers, and therapeutic specialists. To access them:
          </p>
          <ul className="text-slate-700 space-y-2 ml-4 list-disc">
            <li>Click the "Search" button next to any resource to find it on YouTube or other streaming platforms</li>
            <li>Explore what resonates with you and honor your own pace and needs</li>
            <li>If you find any content triggering or uncomfortable, please discontinue and reach out for support</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
