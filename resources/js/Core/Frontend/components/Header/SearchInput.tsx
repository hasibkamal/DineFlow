import { MagnifyingGlassIcon } from '@heroicons/react/20/solid';
import { router } from '@inertiajs/react';
import { useState } from 'react';
import { Input } from '@/Core/Frontend/components/input';

interface SearchInputProps {
    variant?: 'default' | 'electronic';
}

const SearchInput: React.FC<SearchInputProps> = ({ variant = 'default' }) => {
    const [searchText, setSearchText] = useState<string>('');

    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        router.get('/products', searchText ? { search: searchText } : {}, {
            preserveState: false,
        });
        setSearchText('');
    };

    if (variant === 'electronic') {
        return (
            <form
                onSubmit={handleSearch}
                className="relative flex w-full overflow-hidden rounded-full bg-primary-foreground p-1"
            >
                <label className="flex w-full items-center">
                    <Input
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            setSearchText(e.target.value)
                        }
                        value={searchText}
                        className="form-input h-9 w-full appearance-none rounded-l-full border-none bg-transparent pl-5 font-sans text-sm text-foreground transition ease-in-out outline-none placeholder:text-muted-foreground focus:bg-transparent focus:ring-0 focus:outline-none"
                        placeholder="Search for products (e.g. shirt, pant)"
                    />
                </label>
                <button
                    aria-label="Search"
                    type="submit"
                    className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-primary text-primary-foreground transition duration-200 ease-in-out outline-none hover:bg-primary/90 focus:outline-none"
                >
                    <MagnifyingGlassIcon
                        className="h-5 w-5 stroke-2"
                        aria-hidden="true"
                    />
                </button>
            </form>
        );
    }

    return (
        <form
            onSubmit={handleSearch}
            className="flex h-11 w-full items-stretch overflow-hidden rounded-full border-2 border-primary bg-white"
        >
            <button
                type="button"
                className="flex shrink-0 cursor-pointer items-center gap-1 border-r border-gray-200 bg-white px-4 text-xs font-medium whitespace-nowrap text-gray-700 hover:bg-gray-50 xl:text-sm"
            >
                Products
            </button>

            <div className="relative flex min-w-0 flex-1 items-center bg-white">
                <input
                    type="text"
                    value={searchText}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setSearchText(e.target.value)
                    }
                    className="h-full w-full bg-transparent px-4 text-xs text-gray-700 outline-none placeholder:text-gray-400 xl:text-sm"
                    placeholder="Enter a keyword to search products"
                />
            </div>

            <button
                type="submit"
                aria-label="Search"
                className="flex shrink-0 cursor-pointer items-center justify-center bg-primary px-5 text-primary-foreground transition-colors hover:bg-primary/90"
            >
                <MagnifyingGlassIcon className="h-5 w-5" />
            </button>
        </form>
    );
};

export default SearchInput;
