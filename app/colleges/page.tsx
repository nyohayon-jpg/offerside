"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CollegeCard } from "@/components/CollegeCard";
import { Page } from "@/components/Page";
import { usePlayer } from "@/hooks/usePlayer";
import { callFunction } from "@/lib/supabase";
import { College } from "@/types/models";

export default function Colleges() {
  const { player, rate } = usePlayer();
  const [search, setSearch] = useState("");
  const [colleges, setColleges] = useState<College[] | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSearching(true);
    setError(null);
    try {
      const result = await callFunction<{ colleges: College[] }>("college-data", { search });
      setColleges(result.colleges);
    } catch (error: any) {
      setError(error.message);
      setColleges(null);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <Page>
      <h1 className="display text-3xl sm:text-4xl">Look up any US college</h1>
      <p className="mt-3 max-w-prose text-muted-foreground">
        Live from the US Department of Education. See the published price before a coach
        tells you theirs.
      </p>
      <form onSubmit={handleSubmit} className="mt-6 flex max-w-xl gap-2">
        <Input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          required
          minLength={3}
          maxLength={80}
          aria-label="Name of the college"
          placeholder="Name of the college, for example Tulsa"
          className="h-12"
        />
        <Button type="submit" size="lg" disabled={isSearching}>
          {isSearching ? "Searching" : "Search"}
        </Button>
      </form>
      {error && (
        <p role="alert" className="mt-4 text-sm text-red-700">
          {error}
        </p>
      )}
      {colleges?.length === 0 && (
        <p className="mt-8">No college found. Try a shorter part of the name.</p>
      )}
      {colleges && colleges.length > 0 && (
        <>
          <ul className="mt-8 grid gap-4 md:grid-cols-2">
            {colleges.map((college) => (
              <li key={college.id}>
                <CollegeCard college={college} player={player} rate={rate} />
              </li>
            ))}
          </ul>
          <p className="mt-4 max-w-prose text-xs text-muted-foreground">
            Source: College Scorecard, US Department of Education. It is updated about once
            a year, so today&apos;s prices are usually a little higher. The price is for
            students from outside the college&apos;s state. Some colleges charge
            international students more. Health insurance and flights are not included.
          </p>
        </>
      )}
    </Page>
  );
}
