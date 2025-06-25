import { Button } from "@/components/ui/button";

const NotFound = () => {
  return (
    <section className="min-h-screen w-full flex flex-col items-center justify-center p-5 text-center">
      <img
        src="/images/main_logo.png"
        alt=""
        className="w-[150px] h-[150px] object-contain"
      />
      <h1 className="text-xl font-bold mt-4 mb-2">
        The page you were looking for not exits
      </h1>
      <p>maybe the page you're looking for is not found or never exits</p>
      <a href="/">
        <Button className="mt-2">Go to home</Button>
      </a>
    </section>
  );
};

export default NotFound;
