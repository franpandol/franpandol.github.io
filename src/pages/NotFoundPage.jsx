import React from "react";
import { useTranslation } from "react-i18next";
import PageHeader from "../components/PageHeader";
import { LocalizedLink } from "../components/LocalizedLink";

const NotFoundPage = () => {
  const { t } = useTranslation();

  return (
    <main className="w-full">
      <PageHeader title={t("notFound.title")} description={t("notFound.description")}>
        <LocalizedLink
          to="/"
          className="mt-6 inline-block text-sm font-medium text-accent underline-offset-4 hover:underline"
        >
          {t("notFound.home")}
        </LocalizedLink>
      </PageHeader>
    </main>
  );
};

export default NotFoundPage;
