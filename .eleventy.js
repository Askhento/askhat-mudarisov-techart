import { eleventyImageTransformPlugin } from "@11ty/eleventy-img";
import syntaxHighlight from "@11ty/eleventy-plugin-syntaxhighlight";
import { EleventyHtmlBasePlugin } from "@11ty/eleventy";
import markdownIt from "markdown-it";
import markdownItAttrs from "markdown-it-attrs";

export default async function (eleventyConfig) {
    eleventyConfig.setInputDirectory("src");
    eleventyConfig.setOutputDirectory("public");

    eleventyConfig.setLibrary("md", markdownIt({ html: true }).use(markdownItAttrs));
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

    return eleventyConfig;
}
