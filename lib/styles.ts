const styles = {
  boxWidth: "max-w-7xl mx-auto",
  sectionTitle: "font-semibold text-primary text-lg",
  heading: "max-w-3xl text-3xl sm:text-5xl font-semibold capitalize",
  subHeading: "text-base sm:text-xl text-gray-600",
  paragraph: "font-normal text-neutral-600",

  flexCenter: "flex justify-center items-center",
  flexStart: "flex justify-center items-start",

  paddingX: "sm:px-16 px-6",
  paddingY: "sm:py-10 py-6",
  padding: "sm:px-16 px-6 sm:py-12 py-4",

  marginX: "sm:mx-16 mx-6",
  marginY: "sm:my-16 my-6",

  formHeading: "text-3xl sm:text-4xl font-semibold max-w-lg capitalize",
  inputForm:
    "bg-gray-50 border border-neutral-600 focus:border-none w-full py-5 px-3 max-w-sm text-[16px]",
};

export const layout = {
  section: `py-16 md:py-28 px-4 sm:px-6 lg:px-8 xl:px-0 ${styles.boxWidth}`,
  container: `mx-auto max-w-7xl p-4 sm:p-6 lg:p-8`,
  sectionReverse: `flex md:flex-row flex-col-reverse ${styles.paddingY}`,

  sectionImgReverse: `flex-1 flex ${styles.flexCenter} md:mr-10 mr-0 md:mt-0 mt-10 relative`,
  sectionImg: `flex-1 flex ${styles.flexCenter} md:ml-10 ml-0 md:mt-0 mt-10 relative`,

  sectionInfo: `flex-1 ${styles.flexStart} flex-col`,
};

export default styles;
