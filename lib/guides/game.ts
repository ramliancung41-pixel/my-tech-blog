import type { Post } from "../posts";

export const gameGuides: Post[] = [
  {
    slug: "supabase-admob-android-puzzle-game-load-times",
    title: "How I Wired Supabase and Google AdMob Into a Lightweight Android Puzzle Game (Without Hurting Load Times)",
    description:
      "I keep Emoji Match progress on the phone, sync high scores through one Supabase table, and preload AdMob interstitials so ads never sit on the cold start.",
    excerpt:
      "Offline-first scores, a cooldown before the next interstitial, and Google test ad units before the Play Console bundle.",
    category: "Game Design",
    date: "2026-12-27",
    readingMinutes: 8,
    featured: true,
    author: "Ram Lian Cung",
    coverImage: "/images/postgres-query-index.jpg",
    coverAlt: "Database query and index notes on a developer desk",
    tags: ["Android", "AdMob", "Supabase", "Google Play", "Puzzle"],
    content: [
      {
        type: "paragraph",
        text: "The first release of Emoji Match opened, then sat on a blank board while the phone waited for ads and a score request. Levels already lived in local storage. The board did not need the network. I had still blocked the start screen on work that could finish in the background. On a cheap Android phone that hitch felt like a freeze, and a freeze is how a casual puzzle loses the next round.",
      },
      {
        type: "paragraph",
        text: "I ship Emoji Match (`com.ramlian.emojimatch`) through Google Play Console. It is a family matching game: campaign levels, stars, hearts in free play, and a ranks screen. Players can finish a board with the radio off. The public high-score table and AdMob are extras. They have to stay extras.",
      },
      {
        type: "heading",
        level: 2,
        id: "supabase-table",
        text: "One Supabase table instead of a custom Node server",
      },
      {
        type: "paragraph",
        text: "A casual puzzle does not need a VPS, a custom REST stack, and a cron to keep a leaderboard alive. I need a row per player: a display name, stars, levels cleared, and a best score. Supabase is Postgres with a table, Row Level Security, and a client the app can call. That is the whole backend for this game.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Table `player_scores` with `player_id`, `display_name`, `stars`, `levels_cleared`, `best_score`, `updated_at`.",
          "RLS: anyone can read the top rows. A write only lands if it matches the device player id I store locally.",
          "The anon key ships in the app. The service role key never does.",
          "No custom Node process to patch when Play Console asks for a new binary.",
        ],
      },
      {
        type: "paragraph",
        text: "The ranks screen reads local progress first. If the fetch fails, the player still sees their own stars. Seeded rival rows fill the board when the table is empty. That keeps the screen useful on a first install with no signal.",
      },
      {
        type: "code",
        language: "ts",
        filename: "utils/playerScores.ts",
        code: `import { createClient } from "@supabase/supabase-js";
import AsyncStorage from "@react-native-async-storage/async-storage";

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!
);

const CACHE_KEY = "emojiMatch.scoreCache";

export type ScoreRow = {
  player_id: string;
  display_name: string;
  stars: number;
  levels_cleared: number;
  best_score: number;
};

export async function fetchTopScores(limit = 20): Promise<ScoreRow[]> {
  const { data, error } = await supabase
    .from("player_scores")
    .select("player_id, display_name, stars, levels_cleared, best_score")
    .order("stars", { ascending: false })
    .limit(limit);

  if (error || !data) {
    const cached = await AsyncStorage.getItem(CACHE_KEY);
    return cached ? (JSON.parse(cached) as ScoreRow[]) : [];
  }

  await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data));
  return data;
}

export async function upsertMyScore(row: ScoreRow): Promise<void> {
  const { error } = await supabase.from("player_scores").upsert(row, {
    onConflict: "player_id",
  });
  // Offline is fine. Local progress already saved. Retry on the next win.
  if (error) return;
}
`,
      },
      {
        type: "heading",
        level: 2,
        id: "offline-first",
        text: "Offline-first when mobile data drops",
      },
      {
        type: "paragraph",
        text: "Campaign stars, hearts, and best times stay in AsyncStorage. A win writes locally, then I try `upsertMyScore`. If the insert times out, I do not roll back the stars. The next successful win, or the next time the ranks screen opens with a network, I send the latest local row. Last write wins for one device. That is enough for a matching game.",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Save the level result to disk before any network call.",
          "Fetch the leaderboard with a short timeout. On failure, show the cached list.",
          "Never block level select on Supabase. The board has to open with the radio off.",
          "Retry the upsert in the background. Do not pop an error dialog for a lost score sync.",
        ],
      },
      {
        type: "paragraph",
        text: "The Play listing already promises offline play after install. If ranks or ads stall the splash, that promise is a lie. I initialize Mobile Ads after the first screen paints, and I fetch scores when the player opens Ranks, not on every cold start.",
      },
      {
        type: "heading",
        level: 2,
        id: "admob-mistake",
        text: "The interstitial that fired too early",
      },
      {
        type: "paragraph",
        text: "My first AdMob pass showed an interstitial the moment a level failed, and another on app launch. Retention dropped. Kids and parents closed the app. That pattern also sits close to AdMob policy trouble: unexpected full-screen ads, ads that look like part of the game, and accidental clicks. Families ads on Play are stricter. A full-screen unit on failure felt like a punishment, not a break.",
      },
      {
        type: "paragraph",
        text: "I pulled launch and fail interstitials. Rewarded ads stay opt-in: extra time, restore hearts, or unlock a level after the player taps Watch. Banners sit in a labeled slot with gap from the controls. Interstitials only run after a natural round break, and only with a cooldown.",
      },
      {
        type: "heading",
        level: 2,
        id: "preload-cooldown",
        text: "Preload in the background, show after a break",
      },
      {
        type: "paragraph",
        text: "I preload the next interstitial while the player is on the level map. When a campaign win returns to that map, a counter ticks. Every second win, I show the already-loaded ad, then start the next preload. A cooldown timestamp in storage stops a second interstitial if the player clears boards quickly. If the ad is not ready, I skip it. I never stall the map waiting for fill.",
      },
      {
        type: "code",
        language: "ts",
        filename: "utils/interstitialGate.ts",
        code: `import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  InterstitialAd,
  AdEventType,
  TestIds,
} from "react-native-google-mobile-ads";

// Debug builds use Google test units. Swap to the live unit only in release.
const UNIT_ID = __DEV__
  ? TestIds.INTERSTITIAL
  : "ca-app-pub-xxxxxxxxxxxxxxxx/yyyyyyyyyy";

const COOLDOWN_MS = 90_000;
const LAST_SHOW_KEY = "emojiMatch.lastInterstitialAt";

let preloaded: InterstitialAd | null = null;

export function preloadInterstitial(): void {
  if (preloaded?.loaded) return;
  const ad = InterstitialAd.createForAdRequest(UNIT_ID);
  preloaded = ad;
  ad.addAdEventListener(AdEventType.ERROR, () => {
    if (preloaded === ad) preloaded = null;
  });
  ad.load();
}

export async function showInterstitialAfterRoundBreak(): Promise<void> {
  const raw = await AsyncStorage.getItem(LAST_SHOW_KEY);
  const last = raw ? Number(raw) : 0;
  if (Date.now() - last < COOLDOWN_MS) return;

  const ad = preloaded?.loaded ? preloaded : null;
  preloaded = null;
  if (!ad) {
    preloadInterstitial();
    return;
  }

  await AsyncStorage.setItem(LAST_SHOW_KEY, String(Date.now()));
  await new Promise<void>((resolve) => {
    const done = () => {
      preloadInterstitial();
      resolve();
    };
    ad.addAdEventListener(AdEventType.CLOSED, done);
    ad.addAdEventListener(AdEventType.ERROR, done);
    void ad.show().catch(done);
  });
}
`,
      },
      {
        type: "paragraph",
        text: "Debug builds stay on `TestIds.INTERSTITIAL` and the other Google sample units. A live unit on a developer phone that I tap while testing is how invalid traffic starts. Release builds use the real unit ids. I do not click my own live ads.",
      },
      {
        type: "heading",
        level: 2,
        id: "play-app-ads",
        text: "Play Console website URL and app-ads.txt",
      },
      {
        type: "paragraph",
        text: "AdMob wants the developer website URL from the Play listing, and it crawls `app-ads.txt` on that domain root. Website `ads.txt` for AdSense is a different file. I keep the publisher line in the same shape: `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`. After a listing change I open the HTTPS URL in a browser and confirm a plain-text 200, not an HTML 404.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Play Console → Store listing → website URL matches the domain that hosts `app-ads.txt`.",
          "Debug and internal testing stay on Google test ad unit IDs.",
          "Internal track first. Only then upload the release AAB.",
          "Child-directed / Families settings stay on before any ad request, because this listing is a family puzzle.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "load-times",
        text: "What actually protected load time",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "First paint uses local assets and local save data.",
          "Mobile Ads initialize after that paint, not on the critical path.",
          "Interstitials preload on the map, not on the splash.",
          "Score fetch runs when Ranks opens, with a cache fallback.",
          "A missing ad skips. The player is never held on a spinner for fill.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "improve-next",
        text: "What I Would Improve Next",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Put `app-ads.txt` on the developer domain and re-check it after every Play website URL edit.",
          "Queue failed score upserts in AsyncStorage and flush them when NetInfo reports online.",
          "Cap leaderboard payloads to name and stars so ranks stay cheap on 3G.",
          "Preload the rewarded unit when the hearts modal is about to open, still without showing it until the player taps.",
          "Add a Play pre-launch check that the release build does not request test units, and that debug builds never request live units.",
        ],
      },
      {
        type: "paragraph",
        text: "Emoji Match stays a local puzzle first. Supabase holds the public score row. AdMob waits for a round break. Load time belongs to the board, not to the network.",
      },
    ],
  },
  {
    slug: "fixing-meshy-fbx-mixamo-weapon-alignment-unity-6",

    title: "Fixing Meshy FBX Imports, Mixamo Rigging, and Weapon Alignment in Unity 6",
    description:
      "I unzip Meshy FBX files outside Assets, extract textures and drop URP Smoothness, clean the mesh in Blender for Mixamo, then socket weapons under mixamorig:RightHand in Unity 6.",
    excerpt:
      "Plastic albedo, a Mixamo auto-rig that failed on fused arms, and a rifle floating off the palm — the Meshy pipeline I now run on a Ryzen 5 5500 with no dedicated GPU.",
    category: "Game Design",
    date: "2026-12-25",
    readingMinutes: 8,
    featured: true,
    author: "Ram Lian Cung",
    coverImage: "/images/photo-to-3d-character.jpg",
    coverAlt: "Generated 3D character reference beside a workstation monitor",
    tags: ["Unity", "Meshy", "Mixamo", "Blender", "Characters"],
    content: [
      {
        type: "paragraph",
        text: "The first Meshy character I dropped into Unity 6 stood in a T-pose with a rifle hanging in the air beside the palm. Mixamo had accepted the mesh. The auto-rig finished. Idle played. The gun still floated a few centimeters off the fingers, and the albedo looked like wet plastic under URP. I build a 3D Unity 6 action game on a Ryzen 5 5500 with 16 GB of RAM and no dedicated GPU. Meshy AI and Mixamo are how I get characters moving without modeling every edge by hand. The import path is where the day usually dies.",
      },
      {
        type: "paragraph",
        text: "A raw Meshy export is a zip of an FBX, PBR maps, and 30,000 to 50,000 triangles. Mixamo wants arm gaps. Unity wants Humanoid. The weapon wants a bone that still exists after import.",
      },
      {
        type: "heading",
        level: 2,
        id: "what-broke",
        text: "What failed on the first import",
      },
      {
        type: "paragraph",
        text: "I unzipped the Meshy download straight into `Assets/`. Unity imported the FBX, the nested folders, and a second copy of every PNG. Then I dragged a Mixamo idle onto a Generic rig and parented the rifle to the character root. The editor still ran. The character looked chrome. The weapon missed the hand on every frame of the idle.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Textures stayed packed inside the FBX, so the URP material never picked up the Meshy albedo.",
          "Shoulders were welded to the torso in a sloppy A-pose, and Mixamo mapped the arms to the chest.",
          "`Optimize Game Objects` hid `mixamorig:RightHand`, so the rifle had nothing honest to parent to.",
          "The live mesh was still 42,000 triangles, which the phone felt even if the laptop editor did not.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "fbx-textures",
        text: "Unzip outside Assets, then extract textures",
      },
      {
        type: "paragraph",
        text: "I unzip the Meshy archive on the desktop first, outside the Unity project. Then I drag the `.fbx` together with the texture files into `Assets/Models/`. Unity sees the maps as real assets instead of buried import baggage.",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Select the FBX and open the Materials tab.",
          "Set Location to `Extract Textures`. Point the extract at a folder next to the model, such as `Assets/Models/Hero/Textures`.",
          "Create a URP Lit material, assign albedo, normal, and metallic-roughness maps, and drop that material on the mesh.",
          "Dial Smoothness down to `0.2–0.35`. Meshy default maps plus a high Smoothness value read as plastic or chrome on cheap lighting.",
        ],
      },
      {
        type: "paragraph",
        text: "I used to leave Smoothness near 0.5. The inspector looked fine in a dark Scene view. Under the game sun the jacket became a mirror. I ship 0.25 on cloth and 0.35 on a metal buckle.",
      },
      {
        type: "heading",
        level: 2,
        id: "mixamo-prep",
        text: "Clean the pose in Blender before Mixamo",
      },
      {
        type: "paragraph",
        text: "Mixamo is picky about arm gaps. A Meshy T-pose with the biceps fused to the ribs will auto-rig, then break on the first walk. I open Blender, switch to Edit Mode, and pull the arms until I can see daylight in the armpit.",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Stand the character on the world origin, facing forward.",
          "Apply transforms with `Ctrl + A`. A leftover scale of 0.01 makes Mixamo tiny or huge.",
          "Export the mesh only for the first Mixamo upload. Skip empties and cameras.",
          "Upload to Mixamo, place the chin, wrists, elbows, knees, and groin markers, then watch the preview walk.",
        ],
      },
      {
        type: "paragraph",
        text: "After the first rigged download, I grab extra clips as `Without Skin`. Walk, idle, and aim do not need another copy of the 4K textures. Unity retargets those clips onto the Humanoid avatar, and my 16 GB machine stops paging when I import ten animations.",
      },
      {
        type: "heading",
        level: 2,
        id: "unity-humanoid",
        text: "Switch the Rig tab to Humanoid",
      },
      {
        type: "paragraph",
        text: "The Mixamo FBX lands in Unity as Generic. Generic plays that one clip and refuses Mecanim retargeting. I select the base character FBX, open Rig, set Animation Type to Humanoid, Apply, then Configure.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Bone mapping warnings matter. A missing left hand or a jaw mapped to the head will twist the idle.",
          "I leave `Optimize Game Objects` off. Optimization strips intermediate bones from the hierarchy, and I cannot attach a weapon to `mixamorig:RightHand` if that transform is gone.",
          "Avatar definition stays `Create From This Model` on the character that owns the mesh. Extra Mixamo clips use `Copy From Other Avatar` against that Humanoid.",
        ],
      },
      {
        type: "paragraph",
        text: "If Configure shows the arms as dotted, I go back to Blender, widen the pose, and re-upload. Fighting the mapping list for an hour is slower than a five-minute mesh cleanup.",
      },
      {
        type: "heading",
        level: 2,
        id: "weapon-socket",
        text: "Stop parenting the rifle to the bone origin",
      },
      {
        type: "paragraph",
        text: "`mixamorig:RightHand` is the wrist, not the palm. Parenting a gun prefab there with identity rotation sits the mesh through the forearm or beside the fingers. I create an empty child named `WeaponSocket` under `mixamorig:RightHand`, then enter Play Mode with Idle and Aim looping.",
      },
      {
        type: "list",
        ordered: true,
        items: [
          "Drop the weapon as a child of `WeaponSocket` so I can see it against the animated hand.",
          "Nudge local position and rotation until the grip sits in the palm on Idle, then check Aim so the barrel still lines up with the camera.",
          "Copy the `WeaponSocket` Transform values, exit Play Mode, and paste them back. Unity throws Play Mode edits away unless I copy first.",
        ],
      },
      {
        type: "paragraph",
        text: "The prefab pivot should be the grip, not the muzzle. If Meshy or the gun FBX has a pivot at the origin of the world, I fix that on the weapon before I blame the socket. Runtime attach then stays a zero offset snap.",
      },
      {
        type: "code",
        language: "csharp",
        filename: "Assets/Scripts/Weapons/WeaponSocketAttach.cs",
        code: `using UnityEngine;

public class WeaponSocketAttach : MonoBehaviour
{
    [SerializeField] Transform weaponSocket;
    [SerializeField] GameObject weaponPrefab;

    GameObject equipped;

    void Awake()
    {
        if (weaponSocket == null)
            weaponSocket = FindDeep(transform, "WeaponSocket");
    }

    void Start()
    {
        if (weaponPrefab != null)
            Attach(weaponPrefab);
    }

    public void Attach(GameObject prefab)
    {
        if (prefab == null || weaponSocket == null) return;

        if (equipped != null)
            Destroy(equipped);

        equipped = Instantiate(prefab, weaponSocket);
        equipped.transform.localPosition = Vector3.zero;
        equipped.transform.localRotation = Quaternion.identity;
        equipped.transform.localScale = Vector3.one;
    }

    static Transform FindDeep(Transform root, string name)
    {
        if (root.name == name) return root;
        for (int i = 0; i < root.childCount; i++)
        {
            var found = FindDeep(root.GetChild(i), name);
            if (found != null) return found;
        }
        return null;
    }
}
`,
      },
      {
        type: "paragraph",
        text: "I put this on the character root. Local offsets stay at zero. The Play Mode values on `WeaponSocket` do the aiming.",
      },
      {
        type: "heading",
        level: 2,
        id: "decimate",
        text: "Decimate before the phone sees the mesh",
      },
      {
        type: "paragraph",
        text: "A Meshy hero at 30,000 to 50,000 triangles is fine for a still. It is not fine for a crowd of enemies on a budget Android phone, and it is not kind to a Ryzen 5 5500 with no dedicated GPU when I fill a street. I add a Decimate modifier in Blender, collapse ratio until the silhouette still holds, and apply it before the Mixamo upload.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Target 6,000 to 12,000 triangles for a playable hero or named enemy.",
          "Keep the face and hands denser than the coat if the camera ever gets close.",
          "Re-check Mixamo markers after Decimate. Aggressive collapse can melt fingers into mittens.",
          "Import one 1K albedo on mobile. The 4K Meshy map is a memory tax.",
        ],
      },
      {
        type: "paragraph",
        text: "The same triangle cut is in [the Unity 6 Android mesh guide](/blog/unity-6-android-mesh-mobile-controls-fps). This laptop already stutters if I skip Decimate.",
      },
      {
        type: "heading",
        level: 2,
        id: "differently",
        text: "What I Would Do Differently Next Time",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Decimate in Blender before the first Mixamo upload.",
          "Name the socket `WeaponSocket` on every character so one attach script is enough.",
          "Keep one URP cloth preset for Smoothness instead of eyeballing each Meshy import.",
          "Download Mixamo clips only `Without Skin` from day one.",
          "Store socket values per weapon, so a rifle does not reuse pistol offsets.",
        ],
      },
      {
        type: "paragraph",
        text: "Meshy gets a mesh into the project. Mixamo gets it moving. Unity only looks right after extracted textures, a Humanoid rig I can still see, and a weapon socket fitted on a living idle. Applied scale and a first clip still follow the [low-poly character pipeline](/blog/low-poly-character-blender-unity).",
      },
    ],
  },
  {
    slug: "unity-6-destructible-throwable-vehicle-physics-mobile-fps",

    title: "How I Built Destructible and Throwable Vehicle Physics in Unity 6 Without Tanking Mobile FPS",
    description:
      "I keep parked city cars kinematic until a grab or RPG blast wakes them, swap MeshColliders for BoxCollider hulls when throwing, and pool explosion VFX so a Unity 6 Android street stays playable.",
    excerpt:
      "Kinematic parked cars, BoxCollider throw hulls, and pooled fire/smoke — the three changes that stopped my city cars from melting a budget Android phone.",
    category: "Game Design",
    date: "2026-12-18",
    readingMinutes: 8,
    featured: true,
    author: "Ram Lian Cung",
    coverImage: "/images/unity-scriptable-objects.jpg",
    coverAlt: "Unity editor scene with vehicle and game data panels on a desk monitor",
    tags: ["Unity", "Physics", "Android", "Performance", "Mobile"],
    content: [
      {
        type: "paragraph",
        text: "The first night I filled a Unity 6 city block with parked cars, every car woke up with a live Rigidbody, fire particles waiting on the hood, and Continuous Dynamic collision. On my laptop without a dedicated GPU the editor still crawled. On a Redmi Note 11 the street dropped into the teens the moment I walked past the curb. Grabbing a sedan and throwing it made the hitch worse. The phone was solving physics for vehicles that had not moved in minutes.",
      },
      {
        type: "paragraph",
        text: "I build a small 3D city action game next to codeandbuild.tech. No dedicated GPU on the desk. The only FPS that matters is the Android build. Destructible and throwable cars stayed in the design. The active physics budget did not.",
      },
      {
        type: "heading",
        level: 2,
        id: "what-broke",
        text: "What was melting the frame",
      },
      {
        type: "paragraph",
        text: "A city block is not five props. It is dozens of hulls, lights, and leftover VFX. My first pass did three expensive things at once.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Every parked car had `isKinematic = false` and Continuous Dynamic CCD, so the solver watched them all night.",
          "Thrown cars used MeshColliders copied from the visible mesh, so each impact rebuilt contact work the phone could not afford.",
          "Every RPG hit called `Instantiate` on a fire-and-smoke prefab, then `Destroy` a few seconds later. Garbage and particle spikes stacked on the same frame as the impulse.",
        ],
      },
      {
        type: "paragraph",
        text: "The editor lied to me. It stayed near 60 while the phone stuttered. I started trusting a USB build with the FPS overlay and a scene that only held one street.",
      },
      {
        type: "heading",
        level: 2,
        id: "kinematic-sleep",
        text: "Parked cars stay kinematic until something wakes them",
      },
      {
        type: "paragraph",
        text: "A parked car is scenery until the player grabs it or an RPG blast overlaps it. I leave `isKinematic = true` on spawn. Gravity and continuous collision stay off. The mesh still renders. The solver ignores it.",
      },
      {
        type: "paragraph",
        text: "When a grab starts or a blast trigger fires, I call one wake method: turn kinematic off, set CollisionDetectionMode to Continuous Speculative only for that body, and apply the impulse. Nearby parked cars stay asleep. That cut active Rigidbodies from \"the whole street\" to \"the few things the player just touched.\"",
      },
      {
        type: "code",
        language: "csharp",
        filename: "Assets/Scripts/Vehicles/VehicleThrowHandler.cs",
        code: `using UnityEngine;

[RequireComponent(typeof(Rigidbody))]
public class VehicleThrowHandler : MonoBehaviour
{
    [SerializeField] float throwForce = 18f;
    [SerializeField] float torqueScale = 2.5f;

    Rigidbody rb;
    bool awakeForPhysics;

    void Awake()
    {
        rb = GetComponent<Rigidbody>();
        SleepAsProp();
    }

    public void SleepAsProp()
    {
        awakeForPhysics = false;
        rb.isKinematic = true;
        rb.collisionDetectionMode = CollisionDetectionMode.Discrete;
        rb.linearVelocity = Vector3.zero;
        rb.angularVelocity = Vector3.zero;
    }

    public void WakeForPhysics()
    {
        if (awakeForPhysics) return;
        awakeForPhysics = true;
        rb.isKinematic = false;
        // Speculative is cheaper than Continuous Dynamic on mobile throws.
        rb.collisionDetectionMode = CollisionDetectionMode.ContinuousSpeculative;
    }

    public void ThrowFrom(Vector3 origin, Vector3 direction)
    {
        WakeForPhysics();
        rb.position = origin;
        rb.AddForce(direction.normalized * throwForce, ForceMode.Impulse);
        rb.AddTorque(Random.onUnitSphere * torqueScale, ForceMode.Impulse);
    }
}
`,
      },
      {
        type: "paragraph",
        text: "I also sleep cars again after they settle. If linear and angular speed stay near zero for about a second, I snap them back to kinematic props. That stops a pile of wrecks from staying in the solver forever.",
      },
      {
        type: "heading",
        level: 2,
        id: "box-hulls",
        text: "Thrown cars get BoxCollider hulls, not MeshColliders",
      },
      {
        type: "paragraph",
        text: "The visible car mesh stays for rendering. For physics I use one or two BoxColliders that roughly match the body and cabin. MeshColliders on concave city cars were the quiet killer. They looked correct in the Scene view and cost a fortune on impact.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Author a child empty named `PhysicsHull` with BoxColliders sized in the editor.",
          "Disable MeshCollider on the render mesh, or never add one.",
          "Keep the hull slightly smaller than the art so wheels do not catch invisible edges.",
          "Only enable wheel sphere/capsule colliders if the car can drive. Thrown props do not need them.",
        ],
      },
      {
        type: "paragraph",
        text: "Throws feel a little less \"exact\" against alley corners. The phone stays above a playable floor. That trade is worth it for a city action game where the camera is moving and the player is looking at the arc, not the fender gap.",
      },
      {
        type: "heading",
        level: 2,
        id: "pool-vfx",
        text: "Cap fire and smoke, and pool the explosion prefab",
      },
      {
        type: "paragraph",
        text: "I used to spawn a new explosion on every RPG hit. Ten hits meant ten particle systems, ten Destroy timers, and a GC hitch right when the car left my hands. Now one pool owns a handful of explosion instances. Max two active fire systems on screen for that street. If a third blast happens, I reuse the oldest one.",
      },
      {
        type: "code",
        language: "csharp",
        filename: "Assets/Scripts/VFX/ExplosionPool.cs",
        code: `using System.Collections.Generic;
using UnityEngine;

public class ExplosionPool : MonoBehaviour
{
    public static ExplosionPool Instance { get; private set; }

    [SerializeField] ParticleSystem explosionPrefab;
    [SerializeField] int prewarm = 4;
    [SerializeField] int maxActive = 2;

    readonly Queue<ParticleSystem> idle = new();
    readonly List<ParticleSystem> active = new();

    void Awake()
    {
        Instance = this;
        for (int i = 0; i < prewarm; i++)
        {
            var fx = Instantiate(explosionPrefab, transform);
            fx.gameObject.SetActive(false);
            idle.Enqueue(fx);
        }
    }

    public void PlayAt(Vector3 position)
    {
        while (active.Count >= maxActive)
        {
            var oldest = active[0];
            active.RemoveAt(0);
            oldest.Stop(true, ParticleSystemStopBehavior.StopEmittingAndClear);
            oldest.gameObject.SetActive(false);
            idle.Enqueue(oldest);
        }

        var fx = idle.Count > 0 ? idle.Dequeue() : Instantiate(explosionPrefab, transform);
        fx.transform.position = position;
        fx.gameObject.SetActive(true);
        fx.Play(true);
        active.Add(fx);
    }
}
`,
      },
      {
        type: "paragraph",
        text: "The RPG script only calls `ExplosionPool.Instance.PlayAt(hit.point)` after it wakes nearby vehicles inside a small radius. No Instantiate on the hot path. No Destroy on the same frame as the impulse.",
      },
      {
        type: "heading",
        level: 2,
        id: "mistake",
        text: "The mistake that froze a whole frame",
      },
      {
        type: "paragraph",
        text: "I left Continuous Dynamic on every parked car \"just in case\" a thrown prop clipped them. Continuous Dynamic on idle bodies is expensive for almost no gain. On the first phone build, dragging one car past a row of parked vans produced a single-frame spike I could feel in my hands. The Profiler pointed at Physics.Processing, not at my throw code.",
      },
      {
        type: "paragraph",
        text: "I flipped parked cars back to Discrete while kinematic, and only raised the woken car to Continuous Speculative for the throw. The spike left. Collisions against the curb stayed good enough for a mobile camera. The second freeze was unpooled smoke on every impact. Pooling and a hard max of two fire systems removed that hitch in the same play session.",
      },
      {
        type: "heading",
        level: 2,
        id: "checklist",
        text: "What has to be true on an Android build",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Parked cars start kinematic with Discrete collision.",
          "Wake only on grab, blast overlap, or a direct hit you care about.",
          "Thrown props use BoxCollider hulls; render meshes stay mesh-only.",
          "Explosion and fire VFX come from a pool with a low maxActive.",
          "Settle and re-sleep wrecks so the solver shrinks again.",
          "Profile on the phone, not only in the editor without a GPU.",
        ],
      },
      {
        type: "note",
        title: "Related on this site",
        text: "Mesh and control work for the same Unity 6 Android build lives in [the mobile mesh and joystick guide](/blog/unity-6-android-mesh-mobile-controls-fps).",
      },
      {
        type: "heading",
        level: 2,
        id: "tune-next",
        text: "What I Would Tune Next",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Distance-based sleep: cars behind the camera stay kinematic even after a far blast.",
          "A cheaper \"dent\" material swap instead of swapping whole damaged meshes mid-throw.",
          "Layer matrix cleanup so thrown cars ignore each other's minor scrapes until they slow down.",
          "One shared audio one-shot pool for impacts, capped the same way as fire VFX.",
          "A debug overlay that prints active Rigidbody count on device during a chase.",
        ],
      },
      {
        type: "paragraph",
        text: "Destructible cars only feel free when most of them are asleep. Keep the street kinematic, wake the few the player touches, throw with box hulls, and never Instantiate a fresh explosion for every blast. That is what let my Unity 6 city block stay playable on a budget Android phone without a fancy GPU on the desk.",
      },
    ],
  },
  {
    slug: "unity-6-android-mesh-mobile-controls-fps",
    title:
      "How I Optimized 3D Character Meshes and Mobile Controls in Unity 6 Without Dropping FPS on Budget Android Phones",
    description:
      "I cut a Unity 6 hero from 45,000 triangles to 8,500, fixed a joystick that changed feel with frame rate, and held about 30 fps on a budget Android phone.",
    excerpt:
      "The mesh cut that failed, the 8,500 triangle hero that shipped, and the deltaTime joystick that stopped hitching on a budget Android phone.",
    category: "Game Design",
    date: "2026-12-13",
    readingMinutes: 6,
    featured: true,
    author: "Ram Lian Cung",
    coverImage: "/images/blender-lowpoly-character.jpg",
    coverAlt: "Low-poly character model beside a 3D viewport on a desk",
    tags: ["Unity", "Android", "Blender", "Performance", "Mobile"],
    content: [
      {
        type: "paragraph",
        text: "The hero in my Unity 6 Android build was 45,000 triangles, and the first phone I trusted dropped to 19 fps on a camera turn. The editor sat above 100 fps, so the joystick felt sharp. On a Redmi Note 11 with 4 GB of RAM, the same street hitched whenever the character changed direction.",
      },
      {
        type: "paragraph",
        text: "I build small mobile games next to codeandbuild.tech, usually alone, for phones people already own. Cutting triangles helped the frame time. It did not fix a walk that still lurched when the frame rate moved.",
      },
      {
        type: "heading",
        level: 2,
        id: "failed-cut",
        text: "The cut that failed first",
      },
      {
        type: "paragraph",
        text: "My first fix was the lazy one. I selected the whole character in Blender, added a Decimate modifier, set Collapse, and typed Ratio 0.12. The stats panel said about 5,400 triangles. I exported FBX, dropped the mesh on the player prefab, and built an ARM64 IL2CPP APK.",
      },
      {
        type: "paragraph",
        text: "On the phone the frame time improved. The character did not. The face lost the brow plane I used as the silhouette, and the coat hem tore where Decimate collapsed the cloth edges. The left shoulder pinched through the torso. I reverted that FBX the same night.",
      },
      {
        type: "heading",
        level: 2,
        id: "cost",
        text: "What 45,000 triangles cost on the phone",
      },
      {
        type: "paragraph",
        text: "The original mesh came out of a sculpt pass I never meant to ship. Coat seams, boot laces, and a belt buckle were real geometry. At follow-camera distance on a 6.4 inch screen, most of that detail was one or two pixels. The GPU still transformed every vertex.",
      },
      {
        type: "paragraph",
        text: "Two copies of the hero plus a short street of props pushed the visible count past 180,000 triangles. On the Adreno 610, a hard camera turn cost 48 to 55 ms, about 18 to 20 fps. The hitch showed up exactly when the player was looking at the character.",
      },
      {
        type: "paragraph",
        text: "Read/Write was still on from an old editor tool. Unity then keeps a CPU copy beside the GPU copy, and nothing at runtime read those vertices.",
      },
      {
        type: "table",
        headers: [
          "Piece",
          "Shipped choice",
          "Why",
        ],
        rows: [
          [
            "Hero mesh",
            "8,500 triangles",
            "Silhouette held at follow-camera distance",
          ],
          [
            "Texture",
            "One 1024 atlas",
            "Buckle and lace detail moved off the mesh",
          ],
          [
            "Shadows",
            "One cascade, 18 m",
            "Two cascades cost more than the triangles I cut",
          ],
          [
            "Frame rate",
            "30, vSync off",
            "Uncapped play throttled the phone after two minutes",
          ],
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "decimate",
        text: "Decimate the body, keep the head",
      },
      {
        type: "paragraph",
        text: "What worked was splitting the cut by camera distance. The head and hands stayed denser. The coat, legs, and boots took the harder reduction. I deleted the buckle mesh and painted it into the atlas. A normal map did more than those 900 triangles.",
      },
      {
        type: "paragraph",
        text: "I duplicated the character, then ran Decimate in Collapse mode on the copy. Body ratio was 0.16. Head ratio was 0.42. After Limited Dissolve, the export mesh landed at 8,500 triangles.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Judge the result in solid view from the follow camera, not from a beauty render.",
          "If the shoulder line and coat hem still read as a black shape, the triangle count is allowed.",
          "If a hole opens on the hip, undo that region and cut somewhere else.",
          "Export the light mesh. Keep the sculpt in the blend file, not in the player build.",
        ],
      },
      {
        type: "paragraph",
        text: "I still check height against a 1 meter cube, the same check as the [Blender to Unity export](/blog/blender-to-unity-export-scale) notes.",
      },
      {
        type: "heading",
        level: 2,
        id: "import",
        text: "Import settings I had left on desktop defaults",
      },
      {
        type: "paragraph",
        text: "Read/Write went off. Mesh Compression went to Medium, because High shifted the boot soles into the ground. Optimize Mesh stayed on. Tangents used Mikktspace for the normal map. The rig stayed Humanoid.",
      },
      {
        type: "paragraph",
        text: "Animation compression was Optimal. A loose keyframe error made the feet slide. The Android URP asset uses MSAA off, render scale 0.85, one shadow cascade, and shadow distance 18. Uncapped, the phone fell off after about two minutes, so I locked the build to 30 fps.",
      },
      {
        type: "code",
        language: "csharp",
        filename: "Assets/Scripts/MobileFrameBudget.cs",
        code: "using UnityEngine;\n\npublic class MobileFrameBudget : MonoBehaviour\n{\n    [SerializeField] int targetFps = 30;\n\n    void Awake()\n    {\n        QualitySettings.vSyncCount = 0;\n        Application.targetFrameRate = targetFps;\n        Screen.sleepTimeout = SleepTimeout.NeverSleep;\n    }\n}\n",
      },
      {
        type: "paragraph",
        text: "Put `MobileFrameBudget` on a bootstrap object in the first scene. `Application.targetFrameRate` does nothing useful while vSync is on. I wasted one build with vSync still at 1, then blamed the mesh again.",
      },
      {
        type: "heading",
        level: 2,
        id: "joystick",
        text: "The joystick still felt broken",
      },
      {
        type: "paragraph",
        text: "At 8,500 triangles the phone sat around 27 fps, and the character still lurched. The first script fed the stick straight into `CharacterController.Move`, with no deadzone. A resting thumb drifted the player across the street.",
      },
      {
        type: "paragraph",
        text: "The worse bug was smoothing. I wrote `Vector3.Lerp(current, target, 0.25f)` once per frame. Near 110 fps that reached speed immediately. On the phone, where a frame sometimes took 40 ms, the same 0.25 made the character start late and then jump. The editor hid it.",
      },
      {
        type: "paragraph",
        text: "Deadzone settled at 0.15 of the stick radius. Below that, output is zero. Above that, I remap the rest of the range so speed does not jump. The blend uses `Time.deltaTime`, so a slow frame advances the same curve by more time.",
      },
      {
        type: "code",
        language: "csharp",
        filename: "Assets/Scripts/TouchJoystick.cs",
        code: "using UnityEngine;\nusing UnityEngine.EventSystems;\n\npublic class TouchJoystick : MonoBehaviour, IPointerDownHandler, IDragHandler, IPointerUpHandler\n{\n    [SerializeField] RectTransform knob;\n    [SerializeField] float radius = 90f;\n    [SerializeField] float deadzone = 0.15f;\n    [SerializeField] float sharpness = 14f;\n\n    public Vector2 Value { get; private set; }\n\n    Vector2 raw;\n    Vector2 smooth;\n\n    public void OnPointerDown(PointerEventData eventData) => OnDrag(eventData);\n\n    public void OnDrag(PointerEventData eventData)\n    {\n        RectTransformUtility.ScreenPointToLocalPointInRectangle(\n            (RectTransform)transform, eventData.position, eventData.pressEventCamera, out var local);\n        raw = Vector2.ClampMagnitude(local / radius, 1f);\n    }\n\n    public void OnPointerUp(PointerEventData eventData) => raw = Vector2.zero;\n\n    void Update()\n    {\n        float magnitude = raw.magnitude;\n        Vector2 target = Vector2.zero;\n        if (magnitude > deadzone)\n        {\n            float scaled = (magnitude - deadzone) / (1f - deadzone);\n            target = raw.normalized * scaled;\n        }\n\n        float blend = 1f - Mathf.Exp(-sharpness * Time.deltaTime);\n        smooth = Vector2.Lerp(smooth, target, blend);\n        Value = smooth.sqrMagnitude < 0.0004f ? Vector2.zero : smooth;\n        if (knob != null) knob.anchoredPosition = Value * radius;\n    }\n}\n",
      },
      {
        type: "paragraph",
        text: "`PlayerMotor` reads that value. Speed is meters per second. `CharacterController.Move` gets speed times `Time.deltaTime`, so a long frame moves the body farther instead of changing the pace.",
      },
      {
        type: "code",
        language: "csharp",
        filename: "Assets/Scripts/PlayerMotor.cs",
        code: "using UnityEngine;\n\n[RequireComponent(typeof(CharacterController))]\npublic class PlayerMotor : MonoBehaviour\n{\n    [SerializeField] TouchJoystick joystick;\n    [SerializeField] Transform cameraPivot;\n    [SerializeField] float speed = 3.6f;\n    [SerializeField] float turnSharpness = 12f;\n    [SerializeField] float gravity = -18f;\n\n    CharacterController body;\n    Vector3 planar;\n    float vertical;\n\n    void Awake() => body = GetComponent<CharacterController>();\n\n    void Update()\n    {\n        Vector2 stick = joystick.Value;\n        Vector3 wish = new Vector3(stick.x, 0f, stick.y);\n        if (cameraPivot != null)\n            wish = Quaternion.Euler(0f, cameraPivot.eulerAngles.y, 0f) * wish;\n\n        float blend = 1f - Mathf.Exp(-turnSharpness * Time.deltaTime);\n        planar = Vector3.Lerp(planar, wish * speed, blend);\n\n        if (body.isGrounded && vertical < 0f) vertical = -2f;\n        vertical += gravity * Time.deltaTime;\n        body.Move((planar + Vector3.up * vertical) * Time.deltaTime);\n\n        if (planar.sqrMagnitude > 0.05f)\n        {\n            Quaternion look = Quaternion.LookRotation(planar, Vector3.up);\n            transform.rotation = Quaternion.Slerp(transform.rotation, look, blend);\n        }\n    }\n}\n",
      },
      {
        type: "paragraph",
        text: "The canvas needs a GraphicRaycaster, and the stick image needs Raycast Target on. Mine looked correct and ignored every drag until I turned that flag on.",
      },
      {
        type: "heading",
        level: 2,
        id: "numbers",
        text: "What the laptop and the phone actually showed",
      },
      {
        type: "paragraph",
        text: "Same street, same camera, one hero, eight props, URP, shadows on. Laptop numbers are from the editor. Phone numbers are from a development build with the profiler on USB, after the device was warm.",
      },
      {
        type: "table",
        headers: [
          "Build",
          "Laptop",
          "Redmi Note 11",
        ],
        rows: [
          [
            "45,000 tri mesh, raw stick",
            "112 fps",
            "18 to 21 fps, hitch on turns",
          ],
          [
            "Decimate 0.12 on the whole mesh",
            "120 fps",
            "28 fps, face and coat broken",
          ],
          [
            "8,500 tri mesh, per-frame lerp",
            "118 fps",
            "26 to 28 fps, lurch on release",
          ],
          [
            "8,500 tri mesh, 30 fps cap, deadzone 0.15, deltaTime smoothing",
            "30 fps, capped",
            "29 to 31 fps, turns stay even",
          ],
        ],
      },
      {
        type: "paragraph",
        text: "The capped laptop number is a cap, not a win. Desktop fps is not the pass condition. The uncapped phone throttled in the third minute. After the 30 fps cap, the phone stayed near 30 through a five-minute loop. It still dipped to 26 when the pause menu opened.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Write the triangle count down. Guessing from the viewport is how 45,000 ships again.",
          "Turn Read/Write off unless runtime code truly reads the mesh.",
          "Set vSync to 0 before you trust Application.targetFrameRate.",
          "Test the deadzone with a resting thumb, not a mouse drag in the editor.",
          "Smooth with Time.deltaTime. A per-frame lerp constant is not a feel setting.",
          "Play on the phone after the device is warm, with the profiler connected.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "differently",
        text: "What I would do differently next time",
      },
      {
        type: "paragraph",
        text: "I would set the triangle budget before the sculpt, not after the phone fails. 8,500 was a recovery number. A hero that shares the screen with enemies should start nearer 6,000 to 8,000, face kept, boot detail left to the texture. I would also write the joystick with deltaTime on the first day the character can walk, even as a capsule. The first Android build belongs on that same budget phone.",
      },
    ],
  },
  {
    slug: "blender-to-unity-export-scale",
    title: "Export a Blender Scene to Unity Without Broken Scale",
    description:
      "Set Blender units, apply scale, and export FBX so a 2 meter doorway stays a 2 meter doorway in Unity.",
    excerpt:
      "The unit, scale, and FBX settings that keep a Blender scene the right size in Unity.",
    category: "Game Design",
    date: "2026-10-11",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/blender-unity-export.jpg",
    tags: ["Blender", "Unity", "FBX", "3D"],
    content: [
      {
        type: "paragraph",
        text: "A doorway that was two meters in Blender and twenty centimeters in Unity is not a Unity bug. It is a unit and scale problem you exported on purpose without noticing. Blender's default cube is two meters on a side if your scene units are metric, and Unity treats one unit as one meter. The export step can rescale, rotate, and bake those choices into the file. If you fix the size by dragging the transform in Unity, the next export overwrites the fix.",
      },
      {
        type: "paragraph",
        text: "Do the correction in Blender, apply it, and export with a written preset. The goal is boring: a wall that is 4 meters long in Blender is 4 units long in Unity, standing up, with the pivot where the gameplay code expects it. Lights and cameras stay behind unless you have a reason. Materials will not match exactly. Scale should.",
      },
      {
        type: "heading",
        level: 2,
        id: "units",
        text: "Set units before you model the second wall",
      },
      {
        type: "paragraph",
        text: "In Scene Properties, set Unit System to Metric and Unit Scale to 1. Model to real sizes. A character that should be 1.8 meters tall is 1.8 meters in the viewport, not 1.8 centimeters that you plan to scale later. Later never comes. If you already modeled at the wrong size, scale the empty that parents the set, then apply that scale. Do not leave a scale of 100 on the object and hope the exporter agrees with you.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Apply location, rotation, and scale on the mesh with Ctrl+A before export.",
          "Put the object's origin where Unity should pivot: the floor center for a prop, the hinge for a door.",
          "Freeze a test cube that is exactly 1 meter and export it with every batch. If the cube is wrong, the building is wrong.",
          "Name objects in a way Unity can live with. Spaces and duplicate names become ugly prefab names.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "fbx",
        text: "An FBX preset you can repeat",
      },
      {
        type: "paragraph",
        text: "FBX is the path most Unity projects still use for environment meshes. In the export dialog, set Forward to -Z Forward and Up to Y Up so the mesh stands up in Unity's coordinate system. Apply Scalings as FBX All. Selected Objects only, so a hidden camera does not ride along. Mesh smoothing should be faces or normals you already set, not a surprise.",
      },
      {
        type: "code",
        language: "text",
        filename: "export-preset.txt",
        code: "Format: FBX\nInclude: Selected Objects\nTransform: -Z Forward, Y Up\nApply Scalings: FBX All\nApply Unit: on\nGeometry: apply modifiers, tangent space on\nArmature: only if this object is a character\n",
      },
      {
        type: "paragraph",
        text: "glTF is a reasonable alternative when you want materials to travel and you are not using a complex armature from an older pipeline. Pick one format per project. Mixing FBX for the level and glTF for props is fine. Mixing two scale conventions is not. Write the choice in the README next to the preset.",
      },
      {
        type: "heading",
        level: 2,
        id: "unity",
        text: "What to check on the Unity importer",
      },
      {
        type: "paragraph",
        text: "Select the imported model. Scale Factor should be 1 if you exported in meters. Convert Units can double-convert a file you already converted. If the test cube is 100 times too big, you are converting twice. If it is on its side, the forward axis was wrong and you should re-export, not rotate the prefab and call it done. Rotation on the prefab hides the next artist's export.",
      },
      {
        type: "steps",
        items: [
          {
            title: "Drop the test cube in an empty scene",
            text: "Compare it to a Unity cube, which is 1 meter. They should match. This takes ten seconds and saves a day.",
          },
          {
            title: "Drop the doorway",
            text: "A default character controller is about 2 meters tall. The character should walk through without a scale hack on either object.",
          },
          {
            title: "Check the pivot",
            text: "Rotate the door in play mode. If it orbits the room, the origin is still at the world center. Fix it in Blender.",
          },
          {
            title: "Save the importer settings",
            text: "Use a preset on the model importer so the next FBX does not reset Scale Factor.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "colliders",
        text: "Colliders are not the mesh",
      },
      {
        type: "paragraph",
        text: "A beautiful wall with a mesh collider made of every bevel is how a WebGL build stutters. Export a simple collision mesh, or block the doorway with box colliders in Unity. Name the collision object with a prefix such as UCX_ so a person can find it. Do not parent gameplay logic to a mesh you will re-export every afternoon. Parent the mesh under an empty that owns the scripts.",
      },
      {
        type: "paragraph",
        text: "Normals and smoothing come next, after scale is boring. If the silhouette and the size are right, a smoothing group is a small fix. If the size is wrong, no material will save the screenshot. Keep the one-meter cube in the file. It is the cheapest test in the pipeline.",
      },
      {
        type: "paragraph",
        text: "Write the preset into the project the day it works, including a screenshot of the test cube next to Unity's default cube. The next person who exports, including you in three weeks, will otherwise tick Apply Scalings the other way and ship a level you can only enter by jumping. If a marketplace asset arrives in a different unit, do not silently scale your whole scene to match it. Normalize that asset on import and leave the project at one unit per meter.",
      },
      {
        type: "note",
        title: "Pipeline note",
        text: "These are export settings, not a Blender add-on. Measure the test cube in Unity after every preset change.",
      },
    ],
  },
  {
    slug: "bake-lighting-unity-webgl",
    title: "Bake Lighting in Unity for a WebGL Scene",
    description:
      "Mark static geometry, bake a lightmap, and keep realtime lights for the few objects that move.",
    excerpt:
      "A lighting bake workflow for Unity WebGL so a scene looks finished without a realtime lighting budget.",
    category: "Game Design",
    date: "2026-10-11",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/unity-light-bake.jpg",
    tags: ["Unity", "Lighting", "WebGL", "Performance"],
    content: [
      {
        type: "paragraph",
        text: "WebGL does not have the light budget of a desktop game. A corridor with four realtime lights, soft shadows, and a normal-mapped floor will miss frames on a laptop. Most of that corridor never moves. Bake it. The lightmap stores the color the static surfaces already received, and the player's machine only has to sample a texture. Save realtime light for the character, a flickering practical, or a door that swings through a beam.",
      },
      {
        type: "paragraph",
        text: "Baking is a trade. You give up the ability to move a sunshaft at runtime, and you gain a scene that looks directed. For a portfolio level, a product viz, or a small game that ships in the browser, that trade is usually the right one. This is the order that avoids rebaking the whole afternoon: blockout, static flags, one bake, then art.",
      },
      {
        type: "heading",
        level: 2,
        id: "static",
        text: "Decide what is static",
      },
      {
        type: "paragraph",
        text: "A static wall contributes to the lightmap and can occlude. A moving crate should not be static, or the shadow of its old position will be painted on the floor forever. In the inspector, enable the static flags you mean. Contribute GI for meshes that should receive baked light. Skip the flag on characters, pickups, and doors.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "Walls, floors, and trims: static, baked.",
          "The player and enemies: dynamic, lit by a cheap realtime fill or by light probes.",
          "A swinging lamp: mixed, if you truly need the lamp to move. Otherwise animate the emissive and keep the bake.",
          "Glass: often excluded from the bake and faked with a transparent material.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "lights",
        text: "Set the lights before you generate",
      },
      {
        type: "paragraph",
        text: "Use one directional light as the sun and set its mode to Baked if nothing needs a realtime shadow from it. Add area or spot lights for the pools you actually want, and keep them baked. Intensity in Unity is easy to overdrive. Look at the game view, not only the scene view. A bake that looks bright in the editor and white on WebGL is usually an intensity and color-space surprise. Work in linear color space for a modern built-in or URP project, and do not switch color space after the bake.",
      },
      {
        type: "code",
        language: "text",
        filename: "bake-checklist.txt",
        code: "Lighting window\n- Baked Global Illumination: on\n- Lightmapper: Progressive GPU if the machine has it\n- Direct samples and indirect samples: start modest, raise only where you see noise\n- Lightmap resolution: 10 to 20 texels per unit for a small corridor, lower for a huge floor\n- Albedo boost and indirect intensity: leave near the defaults until a bounce is clearly too dark\n",
      },
      {
        type: "heading",
        level: 2,
        id: "generate",
        text: "Generate, then read the lightmap",
      },
      {
        type: "paragraph",
        text: "Click Generate Lighting and wait. Open the lightmap preview and look for black texels on a wall that should be lit, overlapping UV charts, and a giant texel wasted on a tiny trim. Overlapping UVs look like spilled light. Generate lightmap UVs on import for meshes that do not already have a second UV channel, and give the charts a margin so WebGL's compression does not bleed a shadow across a corner.",
      },
      {
        type: "steps",
        items: [
          {
            title: "Bake the blockout",
            text: "Gray materials, real sizes, one sun. If the composition is ugly in gray, props will not save it.",
          },
          {
            title: "Mark the final static set",
            text: "Unmark anything that moves. Rebake. A door left static is the classic \"shadow of a door I opened.\"",
          },
          {
            title: "Place light probes",
            text: "Dynamic objects sample probes. A character walking through a baked corridor without probes turns black or flat.",
          },
          {
            title: "Build WebGL and look again",
            text: "Compression and color can shift. Judge the build, not only the editor.",
          },
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "budget",
        text: "Keep the bake small enough to ship",
      },
      {
        type: "paragraph",
        text: "Lightmaps are textures. A 4K map on a one-room scene is a download, not a quality setting. Drop resolution on large flat floors and spend texels on the hero corner the camera sees. Group static meshes that share a life cycle so you are not rebaking a city because a picture frame moved. Save the Lighting settings asset with the scene so two developers do not generate different maps.",
      },
      {
        type: "paragraph",
        text: "If you need a light to turn off at runtime, that light is not fully baked. Use a mixed light sparingly, or swap an emissive material. WebGL punishes you for a scene full of mixed lights with realtime shadows. One baked look plus a few probes is the scene people can actually load.",
      },
      {
        type: "heading",
        level: 2,
        id: "probes",
        text: "Probes are part of the bake",
      },
      {
        type: "paragraph",
        text: "A character walking from a sunlit door into a baked interior will pop from bright to black if the probes are missing or too far apart. Place a probe in each lighting zone: the doorway, the middle of the corridor, and the dark end. Generate lighting again after you move them. Reflection probes matter when you have metal or a wet floor. One reflection probe for a small room is enough for WebGL. A grid of them is a download. In the frame debugger, if the character ignores the bake entirely, the mesh is not sampling probes and the shader is only using realtime lights you already turned off. Fix the shader or the light probe setting before you raise lightmap resolution. Resolution will not light a dynamic object.",
      },
      {
        type: "note",
        title: "Version",
        text: "Menu names shift slightly between the Built-in pipeline and URP, and between Unity versions. The decision is the same: static surfaces get baked light, moving objects get probes.",
      },
    ],
  },
  {
    slug: "low-poly-character-blender-unity",
    title: "Build a Low-Poly Character from Blender into Unity",
    description:
      "Model a faceted character with a small material count, rig a simple armature, and export it for Unity.",
    excerpt:
      "A low-poly character pipeline: shape, one material, a simple rig, and an FBX Unity can animate.",
    category: "Game Design",
    date: "2026-10-11",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/blender-lowpoly-character.jpg",
    tags: ["Blender", "Unity", "Characters", "Low Poly"],
    content: [
      {
        type: "paragraph",
        text: "A low-poly character is a design, not a half-finished high-poly model. The facets are the look. You choose a triangle budget, a palette, and a silhouette that reads at the size the camera will actually use. Then you stop. Extra bevels, a second material for the eyes, and a rig with a bone for every finger are how a one-week character becomes a month, and how a WebGL scene gains a draw call it did not need.",
      },
      {
        type: "paragraph",
        text: "This pipeline is for an adult humanoid you can drop into a game: a traveler, a shopkeeper, a player pawn. Keep the clothes on. Keep the face stylized. The point is a mesh that animates and a file Unity imports without a scale surprise. The same export rules as a static prop still apply. A character that is 18 meters tall is an applied-scale problem.",
      },
      {
        type: "heading",
        level: 2,
        id: "silhouette",
        text: "Start with the silhouette",
      },
      {
        type: "paragraph",
        text: "Block the body with cubes and cylinders in front of a reference, then look at it as a black shape. If you cannot tell the pose from the black shape, the camera in game will not either. Shoulders, hair or hat, and the coat hem do more work than facial features. A low-poly face is a few planes. Eyes can be a darker facet, not a separate transparent sphere.",
      },
      {
        type: "table",
        headers: ["Budget", "Use", "Stop when"],
        rows: [
          ["Under 3,000 triangles", "Background crowds, far NPCs", "The silhouette breaks"],
          ["3,000 to 8,000", "A player character in a small game", "You are modeling pores"],
          ["One material", "WebGL and simple lighting", "You need a second shader for the eyes"],
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "color",
        text: "Paint with vertices or one atlas",
      },
      {
        type: "paragraph",
        text: "Vertex colors are the fastest low-poly look: flat facets, no texture resolution to manage, and a shader in Unity that reads color from the mesh. A small atlas is better when you need a repeated pattern or a face that has to hold up in a close-up. Do not do both by accident. Pick vertex color for a cast of background people, or one 512 atlas for the hero.",
      },
      {
        type: "paragraph",
        text: "Keep the palette to a handful of colors so a crowd still looks related. The coat is one color. The skin is one color. A trim color is allowed if it survives at gameplay size. If you cannot see the trim when the character is 200 pixels tall, delete it.",
      },
      {
        type: "heading",
        level: 2,
        id: "rig",
        text: "Rig less than you think",
      },
      {
        type: "paragraph",
        text: "A humanoid that Unity's Mecanim can retarget needs a spine, a head, two arms, and two legs. Fingers can be a mitten bone. Facial bones can wait until a cutscene requires them. Weight the mesh automatically, then fix the shoulders and the hips by painting. A knee that collapses is a weight problem, and you will see it in the first walk cycle, not in the bind pose.",
      },
      {
        type: "code",
        language: "text",
        filename: "character-export.txt",
        code: "Apply scale and rotation on the mesh and the armature.\nRest pose standing, facing -Y in Blender so -Z Forward / Y Up stands up in Unity.\nExport FBX with Armature, only the deform bones.\nAdd Leaf Bones: off, unless you know you need them.\nUnity Rig: Humanoid, then configure the avatar and check the muscles.\n",
      },
      {
        type: "heading",
        level: 2,
        id: "unity-character",
        text: "Import and play one clip",
      },
      {
        type: "steps",
        items: [
          {
            title: "Set the rig to Humanoid",
            text: "Configure the avatar. If a bone is unmapped, fix the name or the hierarchy in Blender rather than hand-mapping a new surprise every export.",
          },
          {
            title: "Drop an idle or a walk",
            text: "A retargeted walk from a simple animation is enough to judge weights. If the coat explodes, the armature scale was not applied.",
          },
          {
            title: "Use one material",
            text: "A vertex-color shader or a single atlas. Two materials on a crowd character doubles the cost for a detail nobody sees.",
          },
          {
            title: "Check the height against a 1 meter cube",
            text: "The character should be about 1.8 cubes tall. Scale in the importer if you must, then stop scaling in the scene.",
          },
        ],
      },
      {
        type: "paragraph",
        text: "Animate in place and move the character with code or a root motion choice you made on purpose. Mixing root motion on some clips and not others is how the pawn slides. Name clips idle, walk, and turn. Future you, wiring the animator, will not enjoy \"Armature|Action.004\".",
      },
      {
        type: "heading",
        level: 2,
        id: "lod",
        text: "One mesh is enough until the game is fun",
      },
      {
        type: "paragraph",
        text: "A low-poly hero does not need three levels of detail on day one. The whole point of the budget is that the gameplay mesh is already cheap. Add a simpler mesh later if you actually have a crowd and a profiler capture that says skinning is the cost. Until then, one mesh, one material, and a walk cycle that does not collapse the knees will teach you more than a LOD group. If the coat clips the legs, fix the weights. If the hat detaches, it is not skinned to the head bone. Those two bugs are the review. Export again only after the walk looks right in Blender, because Unity will faithfully play a broken clip.",
      },
      {
        type: "note",
        title: "Style",
        text: "Keep the character clothed and adult, and keep the facet count low enough that the style still reads as a choice. Measure height against a 1 meter cube after import.",
      },
    ],
  },
  {
    slug: "unity-scriptable-objects-game-data",
    title: "Store Game Data in Unity ScriptableObjects",
    description:
      "Replace scattered prefab numbers with ScriptableObject items, weapons, and encounters a designer can edit.",
    excerpt:
      "How ScriptableObjects hold item and weapon data in Unity so designers edit assets, not scene copies.",
    category: "Game Design",
    date: "2026-10-11",
    readingMinutes: 8,
    featured: true,
    author: "CodeAndBuild Team",
    coverImage: "/images/unity-scriptable-objects.jpg",
    tags: ["Unity", "C#", "ScriptableObject", "Game Data"],
    content: [
      {
        type: "paragraph",
        text: "A sword's damage does not belong on a prefab instance in a scene. The next time someone duplicates the pickup, the damage drifts, and a balance change means opening twenty scenes. A ScriptableObject is an asset that holds that data once. Pickups, shops, and spawners point at the asset. You edit the sword in one place, and every sword in the game reads the new number.",
      },
      {
        type: "paragraph",
        text: "ScriptableObjects are data, not a save file. They live in the project and ship with the build. They are a poor place for the player's current hit points, because those change per session and you do not want a play test to overwrite the designer's default. Put design values in the asset. Put runtime values in a plain class that copies what it needs when the scene starts.",
      },
      {
        type: "heading",
        level: 2,
        id: "asset",
        text: "Define an item as an asset",
      },
      {
        type: "paragraph",
        text: "Create a class that extends ScriptableObject. Add a Create Asset menu entry so a designer can make one from the project window. Use a stable id string for saves and analytics. Display names can change. Ids should not, once a save file might contain them.",
      },
      {
        type: "code",
        language: "csharp",
        filename: "ItemDefinition.cs",
        code: "using UnityEngine;\n\n[CreateAssetMenu(menuName = \"Game/Item\")]\npublic class ItemDefinition : ScriptableObject\n{\n    public string id;\n    public string displayName;\n    public int cost;\n    public Sprite icon;\n\n    private void OnValidate()\n    {\n        if (string.IsNullOrWhiteSpace(id))\n        {\n            id = name.ToLowerInvariant().Replace(\" \", \"-\");\n        }\n    }\n}\n",
      },
      {
        type: "paragraph",
        text: "OnValidate is a nudge, not a database. If you rename the asset, decide whether the id follows. For anything already shipped, keep the id and change the display name. A shop that keys off the asset's file name will break when an artist tidies a folder.",
      },
      {
        type: "heading",
        level: 2,
        id: "reference",
        text: "Point gameplay at the asset",
      },
      {
        type: "paragraph",
        text: "A pickup in the scene holds a reference to the ItemDefinition and a count. It does not copy cost into a serialized int on the prefab. When the UI draws a price, it reads definition.cost. When the inventory adds the item, it stores the id and the count, and looks the definition up from a catalog.",
      },
      {
        type: "code",
        language: "csharp",
        filename: "Pickup.cs",
        code: "using UnityEngine;\n\npublic class Pickup : MonoBehaviour\n{\n    public ItemDefinition item;\n    public int count = 1;\n\n    public void Collect(Inventory inventory)\n    {\n        if (item == null || count < 1) return;\n        inventory.Add(item.id, count);\n    }\n}\n",
      },
      {
        type: "heading",
        level: 2,
        id: "catalog",
        text: "Keep a catalog for lookups",
      },
      {
        type: "paragraph",
        text: "Scenes should not be the only place an item exists. A catalog ScriptableObject lists every item. Save games store ids. When you load, you resolve ids through the catalog. If an id is missing, drop that stack and log it. Do not crash a save because a seasonal item was removed. Tell the designer.",
      },
      {
        type: "list",
        ordered: false,
        items: [
          "One catalog asset, assigned in a bootstrap scene or a Resources folder you meant to use.",
          "Ids are unique. OnValidate can warn on duplicates if you scan the list.",
          "Icons and prefabs live on the definition so the shop and the world spawn the same art.",
          "Runtime modifiers, such as a buff, wrap the definition. They do not write back into the asset during play mode.",
        ],
      },
      {
        type: "heading",
        level: 2,
        id: "playmode",
        text: "Play mode edits stick, and that is dangerous",
      },
      {
        type: "paragraph",
        text: "Unlike a MonoBehaviour on a scene object, changes to a ScriptableObject during play mode are edits to the asset. They survive exiting play mode. A debug button that does item.cost = 1 will ship a shop where everything costs 1 if you save the project afterward. If you need to mutate, copy the values into a runtime object. Treat the asset as read-only at runtime.",
      },
      {
        type: "paragraph",
        text: "Designers can then duplicate an item, change the cost, and drop it on a pickup without opening code. Programmers review the class, not every number. That split is the reason to use the feature. A ScriptableObject that only a programmer can edit, full of hidden logic, is a MonoBehaviour with extra steps.",
      },
      {
        type: "heading",
        level: 2,
        id: "lookup",
        text: "Resolve ids when the save loads",
      },
      {
        type: "paragraph",
        text: "Build a dictionary from the catalog once at startup, keyed by id. Loading a save should be a loop over stacks that calls the dictionary and skips ids you no longer ship. Do not search the asset list with a linear scan on every inventory draw. The shop, the pickup, and the save must agree on the same dictionary, or you will show a price for an item the inventory cannot find. When a designer duplicates an item, OnValidate should complain about a repeated id before that asset is placed in a scene. A duplicate id is two different swords that overwrite each other in the dictionary, and the bug appears as the wrong icon, not as an exception. Log the id. Do not log the player's whole inventory on every frame.",
      },
      {
        type: "paragraph",
        text: "Prefabs still exist. The pickup prefab is the collision, the mesh, and the reference to the item asset. The numbers a designer balances live on the asset. If a programmer is typing cost into the prefab because it was faster this morning, move the field and delete the copy. Two sources for the same number is the bug this pattern is meant to end. Review the class in code review, and review the assets as content. They change for different reasons and they should not be stuck in the same diff unless the id scheme itself changed.",
      },
      {
        type: "note",
        title: "Data versus save",
        text: "Keep design values on the ScriptableObject. Keep the player's inventory in a save file of ids and counts. Do not write gameplay progress back onto the asset.",
      },
    ],
  },
];
