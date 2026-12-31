import JSZip from "jszip";

const TRANSITION_XML = {
    fade: '<p:transition spd="med"><p:fade/></p:transition>',
    push: '<p:transition spd="med"><p:push dir="l"/></p:transition>',
    wipe: '<p:transition spd="med"><p:wipe dir="r"/></p:transition>',
    split: '<p:transition spd="med"><p:split orient="horz" dir="out"/></p:transition>',
    cover: '<p:transition spd="med"><p:cover dir="l"/></p:transition>',
};

const extractShapeIds = (slideXml) => {
    const ids = [];
    const seen = new Set();
    const regex = /<p:cNvPr\b[^>]*\bid="(\d+)"/g;
    let match;

    while ((match = regex.exec(slideXml)) !== null) {
        const id = Number(match[1]);
        // id="1" is always the root group shape (p:grpSpPr); skip it
        if (id > 1 && !seen.has(id)) {
            seen.add(id);
            ids.push(id);
        }
    }

    return ids;
};

const buildTimingXml = (shapeIds) => {
    if (!shapeIds.length) return "";

    let nextId = 2;
    const parNodes = shapeIds.map((spid, index) => {
        const outerParId = nextId++;
        const innerParId = nextId++;
        const setId = nextId++;
        const animId = nextId++;
        const delay = index === 0 ? 0 : Math.min(index * 110, 900);

        return `
            <p:par>
              <p:cTn id="${outerParId}" fill="hold">
                <p:stCondLst><p:cond delay="${delay}"/></p:stCondLst>
                <p:childTnLst>
                  <p:par>
                    <p:cTn id="${innerParId}" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" nodeType="withEffect">
                      <p:stCondLst><p:cond delay="0"/></p:stCondLst>
                      <p:childTnLst>
                        <p:set>
                          <p:cBhvr>
                            <p:cTn id="${setId}" dur="1" fill="hold">
                              <p:stCondLst><p:cond delay="0"/></p:stCondLst>
                            </p:cTn>
                            <p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl>
                            <p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst>
                          </p:cBhvr>
                          <p:to><p:strVal val="visible"/></p:to>
                        </p:set>
                        <p:animEffect transition="in" filter="fade">
                          <p:cBhvr>
                            <p:cTn id="${animId}" dur="450"/>
                            <p:tgtEl><p:spTgt spid="${spid}"/></p:tgtEl>
                          </p:cBhvr>
                        </p:animEffect>
                      </p:childTnLst>
                    </p:cTn>
                  </p:par>
                </p:childTnLst>
              </p:cTn>
            </p:par>`;
    }).join("");

    return `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek"><p:cTn id="${nextId++}" dur="indefinite" nodeType="mainSeq"><p:childTnLst>${parNodes}</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>`;
};

const resolveTransition = (slideData) => {
    if (slideData?.transition === "none") return "";
    if (slideData?.transition && TRANSITION_XML[slideData.transition]) {
        return TRANSITION_XML[slideData.transition];
    }
    if (slideData?.type === "section") return TRANSITION_XML.push;
    return TRANSITION_XML.fade;
};

export const applySlideAnimations = async (pptxBuffer, slides = []) => {
    const zip = await JSZip.loadAsync(pptxBuffer);

    const slideFiles = Object.keys(zip.files)
        .filter((name) => /^ppt\/slides\/slide\d+\.xml$/.test(name))
        .sort((a, b) => {
            const numA = Number(a.match(/slide(\d+)\.xml/)?.[1] || 0);
            const numB = Number(b.match(/slide(\d+)\.xml/)?.[1] || 0);
            return numA - numB;
        });

    for (let i = 0; i < slideFiles.length; i++) {
        const filePath = slideFiles[i];
        const slideData = slides[i];
        let xml = await zip.file(filePath).async("string");

        // Strip any existing transition/timing before injecting
        xml = xml
            .replace(/<p:transition\b[\s\S]*?<\/p:transition>/g, "")
            .replace(/<p:timing\b[\s\S]*?<\/p:timing>/g, "");

        const transitionXml = resolveTransition(slideData);
        const shapeIds = extractShapeIds(xml);
        const timingXml = buildTimingXml(shapeIds);

        const injection = `${transitionXml}${timingXml}</p:sld>`;
        xml = xml.replace(/<\/p:sld>\s*$/, injection);

        zip.file(filePath, xml);
    }

    return zip.generateAsync({
        type: "nodebuffer",
        compression: "DEFLATE",
        compressionOptions: { level: 6 }
    });
};
