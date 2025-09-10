
export interface Closeable {

	close(cb?: () => void): null | (() => void);
}