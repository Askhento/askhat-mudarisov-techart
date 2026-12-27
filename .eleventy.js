import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";
import syntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight";
import { EleventyHtmlBasePlugin } from "@11ty/eleventy";

// async function imageShortcode(src, alt, sizes) {
//     let metadata = await Image(`./src${src}`, {
//         widths: ["auto"],
//         formats: ["avif", "jpeg", "gif", "svg"],
//         svgShortCircuit: true,
//         sharpOptions: { animated: true },
//         urlPath: "/images/",
//         outputDir: "./public/images/",
//     });

//     let imageAttributes = {
//         alt,
//         sizes,
//         loading: "lazy",
//         decoding: "async",
//     };

//     return Image.generateHTML(metadata, imageAttributes);
// }

export default async function (eleventyConfig) {
    eleventyConfig.setInputDirectory("src");
    eleventyConfig.setOutputDirectory("public");

    eleventyConfig.addPlugin(eleventyImageTransformPlugin, {
        formats: ["svg", "webp", "jpeg"],
        svgShortCircuit: true,
        widths: ["auto"],
        sharpOptions: { animated: true },
        htmlOptions: {
            imgAttributes: { loading: "lazy", decoding: "async" },
        },
    });

    eleventyConfig.addPlugin(EleventyHtmlBasePlugin);

    eleventyConfig.addPassthroughCopy("./src/css/");
    eleventyConfig.addWatchTarget("./src/css/");
    eleventyConfig.addPassthroughCopy("./src/images/");
    eleventyConfig.addPassthroughCopy({ "./src/favicons": "/" });

    eleventyConfig.addShortcode("year", () => `${new Date().getFullYear()}`);

    eleventyConfig.addPlugin(syntaxHighlight);

    // Configure Eleventy
    return eleventyConfig;
}
