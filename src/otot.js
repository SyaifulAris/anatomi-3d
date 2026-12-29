// Origo (O), insersi (I), saraf (N), tindakan [BM, EN]. Rujukan anatomi am; tidak diambil daripada label sumber model.
const R = `
Sternocleidomastoid|Manubrium of sternum; medial clavicle|Mastoid process|Accessory nerve (XI)|Memusing kepala ke sebelah bertentangan, membengkokkan leher|Turns head to opposite side, flexes neck
Descending part of trapezius|Occipital bone; nuchal ligament|Lateral third of clavicle; acromion|Accessory nerve (XI)|Mengangkat bahu|Elevates scapula
Transverse part of trapezius|Spinous processes of upper thoracic vertebrae|Acromion; spine of scapula|Accessory nerve (XI)|Menarik belikat ke belakang|Retracts scapula
Ascending part of trapezius|Spinous processes of lower thoracic vertebrae|Medial end of spine of scapula|Accessory nerve (XI)|Menurunkan belikat|Depresses scapula
Clavicular head of pectoralis major|Medial half of clavicle|Lateral lip of intertubercular sulcus|Medial and lateral pectoral nerves|Fleksi, aduksi dan pusingan dalam lengan|Flexes, adducts and medially rotates arm
Sternocostal head of pectoralis major|Sternum; upper costal cartilages|Lateral lip of intertubercular sulcus|Medial and lateral pectoral nerves|Aduksi dan pusingan dalam lengan|Adducts and medially rotates arm
Pectoralis minor|Ribs 3–5|Coracoid process|Medial pectoral nerve|Menarik belikat ke depan dan bawah|Protracts and depresses scapula
Serratus anterior|Ribs 1–8 (or 9)|Medial border of scapula|Long thoracic nerve (C5–C7)|Menarik belikat ke depan; lemah menyebabkan belikat bersayap|Protracts scapula; weakness causes winging
Clavicular part of deltoid|Lateral third of clavicle|Deltoid tuberosity|Axillary nerve (C5–C6)|Fleksi dan pusingan dalam lengan|Flexes and medially rotates arm
Acromial part of deltoid|Acromion|Deltoid tuberosity|Axillary nerve (C5–C6)|Abduksi lengan|Abducts arm
Scapular spinal part of deltoid|Spine of scapula|Deltoid tuberosity|Axillary nerve (C5–C6)|Ekstensi dan pusingan luar lengan|Extends and laterally rotates arm
Supraspinatus|Supraspinous fossa|Greater tubercle of humerus|Suprascapular nerve|Memulakan abduksi lengan|Initiates arm abduction
Infraspinatus|Infraspinous fossa|Greater tubercle of humerus|Suprascapular nerve|Pusingan luar lengan|Laterally rotates arm
Teres minor|Lateral border of scapula|Greater tubercle of humerus|Axillary nerve|Pusingan luar lengan|Laterally rotates arm
Subscapularis|Subscapular fossa|Lesser tubercle of humerus|Upper and lower subscapular nerves|Pusingan dalam lengan|Medially rotates arm
Teres major|Inferior angle of scapula|Medial lip of intertubercular sulcus|Lower subscapular nerve|Aduksi dan pusingan dalam lengan|Adducts and medially rotates arm
Latissimus dorsi|T7–L5 spines (thoracolumbar fascia); iliac crest|Floor of intertubercular sulcus|Thoracodorsal nerve|Ekstensi, aduksi, pusingan dalam lengan|Extends, adducts, medially rotates arm
Levator scapulae|Transverse processes C1–C4|Superior angle of scapula|Dorsal scapular nerve; C3–C4|Mengangkat belikat|Elevates scapula
Rhomboid major|Spinous processes T2–T5|Medial border of scapula|Dorsal scapular nerve|Menarik belikat ke belakang|Retracts scapula
Rhomboid minor|Spinous processes C7–T1|Medial border of scapula|Dorsal scapular nerve|Menarik belikat ke belakang|Retracts scapula
Long head of biceps brachii|Supraglenoid tubercle|Radial tuberosity|Musculocutaneous nerve (C5–C6)|Fleksi siku, supinasi|Flexes elbow, supinates
Short head of biceps brachii|Coracoid process|Radial tuberosity|Musculocutaneous nerve (C5–C6)|Fleksi siku, supinasi|Flexes elbow, supinates
Brachialis|Distal anterior humerus|Coronoid process; tuberosity of ulna|Musculocutaneous nerve|Fleksi siku|Flexes elbow
Coracobrachialis|Coracoid process|Medial humerus|Musculocutaneous nerve|Fleksi dan aduksi lengan|Flexes and adducts arm
Brachioradialis|Lateral supracondylar ridge|Styloid process of radius|Radial nerve|Fleksi siku|Flexes elbow
Long head of triceps brachii|Infraglenoid tubercle|Olecranon|Radial nerve|Ekstensi siku|Extends elbow
Lateral head of triceps brachii|Posterior humerus above radial groove|Olecranon|Radial nerve|Ekstensi siku|Extends elbow
Medial head of triceps brachii|Posterior humerus below radial groove|Olecranon|Radial nerve|Ekstensi siku|Extends elbow
Supinator|Lateral epicondyle; supinator crest of ulna|Proximal radius|Deep branch of radial nerve|Supinasi|Supinates
Pronator quadratus|Distal anterior ulna|Distal anterior radius|Anterior interosseous nerve|Pronasi|Pronates
Flexor carpi radialis|Medial epicondyle|Base of 2nd (and 3rd) metacarpal|Median nerve|Fleksi dan abduksi pergelangan|Flexes and abducts wrist
Flexor digitorum profundus|Proximal ulna; interosseous membrane|Distal phalanges 2–5|Anterior interosseous nerve; ulnar nerve|Fleksi hujung jari|Flexes DIP joints
Flexor pollicis longus|Anterior radius; interosseous membrane|Distal phalanx of thumb|Anterior interosseous nerve|Fleksi ibu jari|Flexes thumb
Extensor carpi radialis longus|Lateral supracondylar ridge|Base of 2nd metacarpal|Radial nerve|Ekstensi dan abduksi pergelangan|Extends and abducts wrist
Extensor carpi radialis brevis|Lateral epicondyle|Base of 3rd metacarpal|Radial nerve (deep branch)|Ekstensi pergelangan|Extends wrist
Extensor digitorum|Lateral epicondyle|Extensor expansions of fingers 2–5|Posterior interosseous nerve|Ekstensi jari|Extends fingers
Abductor pollicis longus|Posterior ulna and radius|Base of 1st metacarpal|Posterior interosseous nerve|Abduksi ibu jari|Abducts thumb
Abductor pollicis brevis|Flexor retinaculum; scaphoid; trapezium|Proximal phalanx of thumb|Recurrent branch of median nerve|Abduksi ibu jari|Abducts thumb
Diaphragm|Xiphoid process; lower six costal cartilages; L1–L3|Central tendon|Phrenic nerve (C3–C5)|Otot utama tarikan nafas|Chief muscle of inspiration
External abdominal oblique|Ribs 5–12|Linea alba; pubic tubercle; iliac crest|T7–T12|Fleksi dan pusingan badan|Flexes and rotates trunk
Internal abdominal oblique|Thoracolumbar fascia; iliac crest; inguinal ligament|Ribs 10–12; linea alba; pubis|T7–T12, L1|Fleksi dan pusingan badan|Flexes and rotates trunk
Transversus abdominis|Costal cartilages 7–12; thoracolumbar fascia; iliac crest|Linea alba; pubis|T7–T12, L1|Memampatkan abdomen|Compresses abdomen
Rectus abdominis|Pubic symphysis and crest|Xiphoid process; costal cartilages 5–7|T7–T12|Fleksi badan|Flexes trunk
Psoas major|T12–L5 vertebrae|Lesser trochanter|Anterior rami L1–L3|Fleksi pinggul|Flexes hip
Iliacus|Iliac fossa|Lesser trochanter|Femoral nerve|Fleksi pinggul|Flexes hip
Gluteus maximus|Ilium; sacrum; coccyx; sacrotuberous ligament|Iliotibial tract; gluteal tuberosity|Inferior gluteal nerve|Ekstensi dan pusingan luar pinggul|Extends and laterally rotates hip
Gluteus medius|Ilium, between anterior and posterior gluteal lines|Greater trochanter|Superior gluteal nerve|Abduksi pinggul; menstabilkan pelvis (tanda Trendelenburg)|Abducts hip; stabilises pelvis (Trendelenburg sign)
Gluteus minimus|Ilium, between anterior and inferior gluteal lines|Greater trochanter|Superior gluteal nerve|Abduksi pinggul|Abducts hip
Tensor fasciae latae|Anterior superior iliac spine|Iliotibial tract|Superior gluteal nerve|Abduksi dan fleksi pinggul|Abducts and flexes hip
Piriformis|Anterior sacrum|Greater trochanter|Nerve to piriformis (S1–S2)|Pusingan luar pinggul|Laterally rotates hip
Sartorius|Anterior superior iliac spine|Medial proximal tibia (pes anserinus)|Femoral nerve|Fleksi, abduksi, pusingan luar pinggul; fleksi lutut|Flexes, abducts, laterally rotates hip; flexes knee
Rectus femoris|Anterior inferior iliac spine|Patella, then tibial tuberosity|Femoral nerve|Ekstensi lutut, fleksi pinggul|Extends knee, flexes hip
Vastus lateralis|Greater trochanter; linea aspera|Patella, then tibial tuberosity|Femoral nerve|Ekstensi lutut|Extends knee
Vastus medialis|Intertrochanteric line; linea aspera|Patella, then tibial tuberosity|Femoral nerve|Ekstensi lutut|Extends knee
Vastus intermedius|Anterior femoral shaft|Patella, then tibial tuberosity|Femoral nerve|Ekstensi lutut|Extends knee
Adductor longus|Body of pubis|Linea aspera|Obturator nerve|Aduksi paha|Adducts thigh
Adductor magnus|Inferior pubic ramus; ischial tuberosity|Linea aspera; adductor tubercle|Obturator nerve; tibial part of sciatic nerve|Aduksi paha|Adducts thigh
Gracilis|Body and inferior ramus of pubis|Medial proximal tibia (pes anserinus)|Obturator nerve|Aduksi paha, fleksi lutut|Adducts thigh, flexes knee
Pectineus|Superior pubic ramus|Pectineal line of femur|Femoral nerve (sometimes obturator)|Fleksi dan aduksi paha|Flexes and adducts thigh
Long head of biceps femoris|Ischial tuberosity|Head of fibula|Tibial part of sciatic nerve|Fleksi lutut, ekstensi pinggul|Flexes knee, extends hip
Short head of biceps femoris|Linea aspera|Head of fibula|Common fibular part of sciatic nerve|Fleksi lutut|Flexes knee
Semitendinosus|Ischial tuberosity|Medial proximal tibia (pes anserinus)|Tibial part of sciatic nerve|Fleksi lutut, ekstensi pinggul|Flexes knee, extends hip
Semimembranosus|Ischial tuberosity|Posterior medial tibial condyle|Tibial part of sciatic nerve|Fleksi lutut, ekstensi pinggul|Flexes knee, extends hip
Popliteus|Lateral femoral condyle|Posterior proximal tibia|Tibial nerve|Membuka kunci lutut|Unlocks the knee
Medial head of gastrocnemius|Above medial femoral condyle|Calcaneus via calcaneal tendon|Tibial nerve (S1–S2)|Fleksi plantar, fleksi lutut|Plantarflexes, flexes knee
Lateral head of gastrocnemius|Lateral femoral condyle|Calcaneus via calcaneal tendon|Tibial nerve (S1–S2)|Fleksi plantar, fleksi lutut|Plantarflexes, flexes knee
Soleus|Head of fibula; soleal line of tibia|Calcaneus via calcaneal tendon|Tibial nerve|Fleksi plantar|Plantarflexes
Tibialis anterior|Lateral tibia; interosseous membrane|Medial cuneiform; base of 1st metatarsal|Deep fibular nerve (L4–L5)|Dorsifleksi, inversi; lemah menyebabkan kaki terkulai|Dorsiflexes, inverts; weakness causes foot drop
Tibialis posterior|Tibia; fibula; interosseous membrane|Navicular tuberosity; cuneiforms; metatarsals 2–4|Tibial nerve|Inversi, menyokong lengkung kaki|Inverts, supports arch
Fibularis longus|Head and lateral fibula|Medial cuneiform; base of 1st metatarsal (plantar)|Superficial fibular nerve|Eversi|Everts
Fibularis brevis|Lateral fibula|Tuberosity of 5th metatarsal|Superficial fibular nerve|Eversi|Everts
Extensor hallucis longus|Middle anterior fibula|Distal phalanx of great toe|Deep fibular nerve (L5)|Ekstensi ibu jari kaki|Extends great toe
Extensor digitorum longus|Lateral tibial condyle; anterior fibula|Middle and distal phalanges 2–5|Deep fibular nerve|Ekstensi jari kaki|Extends toes
Flexor hallucis longus|Posterior fibula|Distal phalanx of great toe|Tibial nerve|Fleksi ibu jari kaki|Flexes great toe
Flexor digitorum longus|Posterior tibia|Distal phalanges 2–5|Tibial nerve|Fleksi jari kaki|Flexes toes
Temporalis|Temporal fossa|Coronoid process of mandible|Deep temporal nerves (V3)|Menutup rahang|Closes jaw
Superficial part of masseter|Zygomatic arch|Angle and ramus of mandible|Masseteric nerve (V3)|Menutup rahang|Closes jaw
Deep part of masseter|Zygomatic arch|Ramus of mandible|Masseteric nerve (V3)|Menutup rahang|Closes jaw
Medial pterygoid|Medial surface of lateral pterygoid plate|Medial surface of angle of mandible|Nerve to medial pterygoid (V3)|Menutup rahang|Closes jaw
Bucinator|Alveolar processes of maxilla and mandible|Orbicularis oris (angle of mouth)|Facial nerve (VII)|Menekan pipi|Compresses cheek
Scalenus anterior|Transverse processes C3–C6|First rib|Anterior rami C4–C6|Mengangkat rusuk pertama|Elevates first rib
Scalenus medius|Transverse processes C2–C7|First rib|Anterior rami C3–C8|Mengangkat rusuk pertama|Elevates first rib
Superior rectus|Common tendinous ring|Superior sclera|Oculomotor nerve (III)|Mata ke atas|Elevates eye
Inferior rectus|Common tendinous ring|Inferior sclera|Oculomotor nerve (III)|Mata ke bawah|Depresses eye
Medial rectus|Common tendinous ring|Medial sclera|Oculomotor nerve (III)|Mata ke dalam (aduksi)|Adducts eye
Lateral rectus|Common tendinous ring|Lateral sclera|Abducens nerve (VI)|Mata ke luar (abduksi)|Abducts eye
Superior oblique|Body of sphenoid|Posterolateral sclera, via trochlea|Trochlear nerve (IV)|Intorsi; mata ke bawah semasa aduksi|Intorts; depresses adducted eye
Inferior oblique|Orbital surface of maxilla|Posterolateral sclera|Oculomotor nerve (III)|Ekstorsi; mata ke atas semasa aduksi|Extorts; elevates adducted eye`;
export const OTOT = new Map(R.trim().split('\n').map(l => { const [n, o, i, s, b, e] = l.split('|'); return [n.toLowerCase(), { o, i, s, t: [b, e] }]; }));
